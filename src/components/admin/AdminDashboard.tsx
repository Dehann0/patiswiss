"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { CategoryBannerAdmin } from "@/components/admin/CategoryBannerAdmin";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { mapProductToFormData } from "@/lib/product-mapper";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import { RestaurantSettingsAdmin } from "@/components/admin/RestaurantSettingsAdmin";
import { StatusToggle } from "@/components/admin/StatusToggle";
import {
  deleteProduct,
  fetchAllProducts,
  toggleProductStatus,
  cleanupEmptyCategoryBanners,
} from "@/lib/menu-data";
import {
  fetchAdminBusinesses,
  getStoredBusinessId,
  setStoredBusinessId,
} from "@/lib/admin-tenant";
import { MENU_UNAVAILABLE_MESSAGE } from "@/lib/env-config";
import { formatPrice, getProductImageUrl, normalizeText } from "@/lib/utils";
import { createClient } from "@/lib/supabase";
import type { Product } from "@/types/product";
import type { AdminBusinessMembership } from "@/types/tenant";
import { PATISWISS_BUSINESS_ID } from "@/types/tenant";

type AdminSection = "products" | "banners" | "settings";

export function AdminDashboard() {
  const router = useRouter();
  const [memberships, setMemberships] = useState<AdminBusinessMembership[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [tenantLoading, setTenantLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSection>("products");

  const activeBusiness = useMemo(
    () =>
      memberships.find((item) => item.business_id === businessId)?.business ??
      null,
    [memberships, businessId],
  );

  const loadProducts = useCallback(async (activeBusinessId: string) => {
    if (!activeBusinessId) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchAllProducts(activeBusinessId);
      const safeData = data ?? [];
      setProducts(safeData);
      await cleanupEmptyCategoryBanners(safeData, activeBusinessId);
    } catch (error) {
      console.error("loadProducts failed:", error);
      toast.error(MENU_UNAVAILABLE_MESSAGE);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      setTenantLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error) console.error("Auth check failed:", error);
        if (!user) {
          router.replace("/login");
          return;
        }

        const adminMemberships = await fetchAdminBusinesses();
        if (cancelled) return;

        setMemberships(adminMemberships);

        const stored = getStoredBusinessId();
        const preferred =
          adminMemberships.find((item) => item.business_id === stored)
            ?.business_id ||
          adminMemberships.find(
            (item) => item.business_id === PATISWISS_BUSINESS_ID,
          )?.business_id ||
          adminMemberships[0]?.business_id ||
          "";

        setBusinessId(preferred);
        if (preferred) setStoredBusinessId(preferred);
      } catch (error) {
        console.error("Admin bootstrap failed:", error);
        if (!cancelled) router.replace("/login");
      } finally {
        if (!cancelled) setTenantLoading(false);
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!businessId) return;
    void loadProducts(businessId);
  }, [businessId, loadProducts]);

  const categories = useMemo(() => {
    return [
      "ALL",
      ...new Set((products ?? []).map((product) => product.main_category)),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());

    return (products ?? []).filter((product) => {
      const matchesCategory =
        categoryFilter === "ALL" || product.main_category === categoryFilter;
      const matchesQuery =
        !normalizedQuery ||
        normalizeText(product.name).includes(normalizedQuery) ||
        normalizeText(product.sub_category).includes(normalizedQuery) ||
        normalizeText(product.main_category).includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [products, query, categoryFilter]);

  const handleBusinessChange = (nextBusinessId: string) => {
    setBusinessId(nextBusinessId);
    setStoredBusinessId(nextBusinessId);
    setCategoryFilter("ALL");
    setQuery("");
    setEditingProduct(null);
    setFormOpen(false);
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error(MENU_UNAVAILABLE_MESSAGE);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    setBusyId(product.id);
    try {
      await toggleProductStatus(product.id, !product.status);
      toast.success(
        `${product.name} ${product.status ? "pasif" : "aktif"} yapildi.`,
      );
      await loadProducts(businessId);
    } catch (error) {
      console.error("handleToggleStatus failed:", error);
      toast.error(
        error instanceof Error ? error.message : MENU_UNAVAILABLE_MESSAGE,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      toast.success(`🎉 ${deleteTarget.name} basariyla silindi!`);
      setDeleteTarget(null);
      await loadProducts(businessId);
    } catch (error) {
      console.error("handleDelete failed:", error);
      toast.error(
        error instanceof Error ? error.message : MENU_UNAVAILABLE_MESSAGE,
      );
    } finally {
      setDeleting(false);
    }
  };

  if (tenantLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f5]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4c7a70] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f5]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#10211d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8fd0c2]">
              Multi-Tenant Admin
            </p>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              {activeBusiness?.name ?? "Dukkan"} Yonetim Paneli
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={businessId}
              onChange={(event) => handleBusinessChange(event.target.value)}
              className="min-w-[180px] rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-medium text-white outline-none"
            >
              {memberships.map((item) => (
                <option
                  key={item.business_id}
                  value={item.business_id}
                  className="text-neutral-900"
                >
                  {item.business.name} ({item.business.slug})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
              disabled={!businessId}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#4c7a70] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3f675f] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Yeni Urun Ekle</span>
              <span className="sm:hidden">Ekle</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-3 py-2.5 text-sm text-white/80 hover:bg-white/5"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex gap-2 rounded-2xl border border-neutral-200 bg-white p-1">
          {(
            [
              ["products", "Urunler"],
              ["banners", "Kategori Afisleri"],
              ["settings", "Logo Yukleme"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSection(key)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
                activeSection === key
                  ? "bg-[#4c7a70] text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeSection === "settings" ? (
          <RestaurantSettingsAdmin
            businessId={businessId}
            businessName={activeBusiness?.name ?? "Dukkan"}
            isActive={activeSection === "settings"}
          />
        ) : activeSection === "banners" ? (
          <CategoryBannerAdmin
            products={products}
            productsLoading={loading}
            isActive={activeSection === "banners"}
            businessId={businessId}
          />
        ) : (
          <>
            <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Urun veya kategori ara..."
                  className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-[#4c7a70]"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 outline-none focus:border-[#4c7a70]"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "ALL" ? "Tum Kategoriler" : category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4 flex items-center gap-2 text-sm text-neutral-500">
              <LayoutGrid className="h-4 w-4" />
              {filteredProducts.length} urun listeleniyor
              {activeBusiness ? (
                <span className="text-neutral-400">
                  · {activeBusiness.slug}
                </span>
              ) : null}
            </div>

            {loading ? (
              <div className="flex min-h-[40vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4c7a70] border-t-transparent" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
                <p className="text-lg font-semibold text-neutral-800">
                  Henuz urun yok
                </p>
                <p className="mt-2 text-sm text-neutral-500">
                  Ilk urununuzu ekleyerek menuyu canli hale getirin.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-hidden rounded-3xl border border-neutral-200 bg-white lg:block">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-neutral-50 text-neutral-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Urun</th>
                        <th className="px-4 py-3 font-medium">Kategori</th>
                        <th className="px-4 py-3 font-medium">Fiyat</th>
                        <th className="px-4 py-3 font-medium">Durum</th>
                        <th className="px-4 py-3 font-medium">Islemler</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="border-t border-neutral-100"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={getProductImageUrl(product.image_url)}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 rounded-xl object-cover"
                              />
                              <div>
                                <p className="font-semibold text-neutral-900">
                                  {product.name}
                                </p>
                                <p className="text-xs text-neutral-500">
                                  {product.sub_category}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">{product.main_category}</td>
                          <td className="px-4 py-4">
                            {formatPrice(product.price)}
                          </td>
                          <td className="px-4 py-4">
                            <StatusToggle
                              active={product.status}
                              disabled={busyId === product.id}
                              onChange={() => void handleToggleStatus(product)}
                            />
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setFormOpen(true);
                                }}
                                className="rounded-xl border border-neutral-200 p-2 hover:bg-neutral-50"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(product)}
                                className="rounded-xl border border-red-100 p-2 text-red-500 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid gap-4 lg:hidden">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getProductImageUrl(product.image_url)}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          className="h-16 w-16 rounded-2xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-neutral-900">
                                {product.name}
                              </h3>
                              <p className="text-xs text-neutral-500">
                                {product.main_category} / {product.sub_category}
                              </p>
                            </div>
                            <StatusToggle
                              active={product.status}
                              disabled={busyId === product.id}
                              onChange={() => void handleToggleStatus(product)}
                            />
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[#4c7a70]">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setFormOpen(true);
                          }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-2.5 text-sm font-medium"
                        >
                          <Pencil className="h-4 w-4" />
                          Duzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-red-100 py-2.5 text-sm font-medium text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                          Sil
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      <ProductFormModal
        isOpen={formOpen}
        productId={editingProduct?.id}
        products={products}
        businessId={businessId}
        initialData={
          editingProduct ? mapProductToFormData(editingProduct) : undefined
        }
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        onSaved={() => void loadProducts(businessId)}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        productName={deleteTarget?.name ?? ""}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
