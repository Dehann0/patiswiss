export function CategoryBannerSkeleton() {
  return (
    <section className="relative w-full overflow-hidden bg-neutral-200 animate-pulse">
      <div className="relative h-52 w-full sm:h-60">
        <div className="absolute inset-0 bg-neutral-300" />
        <div className="absolute bottom-0 left-0 w-full p-6">
          <div className="h-7 w-32 rounded-lg bg-neutral-400/70" />
          <div className="mt-3 h-3 w-4/5 max-w-sm rounded bg-neutral-400/60" />
          <div className="mt-2 h-3 w-2/5 max-w-xs rounded bg-neutral-400/50" />
          <div className="mt-3 h-2.5 w-16 rounded bg-neutral-400/50" />
        </div>
      </div>
    </section>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex w-full gap-3.5 rounded-2xl border border-gray-100/50 bg-white p-3.5 shadow-sm animate-pulse">
      <div className="h-24 w-24 shrink-0 rounded-xl bg-neutral-200 sm:h-28 sm:w-28" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="h-4 w-20 rounded bg-neutral-200" />
          <div className="h-4 w-14 rounded bg-neutral-200" />
        </div>
        <div className="h-4 w-3/4 rounded bg-neutral-200" />
        <div className="h-3 w-full rounded bg-neutral-100" />
        <div className="h-3 w-2/3 rounded bg-neutral-100" />
        <div className="mt-auto flex gap-2 pt-1">
          <div className="h-6 w-20 rounded-full bg-neutral-100" />
          <div className="h-6 w-16 rounded-full bg-neutral-100" />
        </div>
      </div>
    </div>
  );
}

export function CategoryTabsSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden border-b border-gray-100 bg-[#F9F9F9]/95 px-4 py-3 animate-pulse">
      <div className="h-10 w-24 shrink-0 rounded-xl bg-neutral-200" />
      <div className="h-10 w-28 shrink-0 rounded-xl bg-neutral-200" />
      <div className="h-10 w-20 shrink-0 rounded-xl bg-neutral-200" />
    </div>
  );
}

export function MenuViewSkeleton() {
  return (
    <div className="animate-pulse">
      <CategoryTabsSkeleton />
      <CategoryBannerSkeleton />
      <div className="space-y-3 bg-[#F9F9F9] px-4 pb-32 pt-4">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </div>
  );
}

export function LandingSkeleton() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 pb-36 pt-10 animate-pulse">
      <div className="h-32 w-32 rounded-full bg-neutral-200" />
      <div className="mt-36 grid w-full max-w-lg grid-cols-2 gap-4">
        <div className="aspect-[1.05] rounded-2xl bg-neutral-200" />
        <div className="aspect-[1.05] rounded-2xl bg-neutral-200" />
      </div>
    </div>
  );
}
