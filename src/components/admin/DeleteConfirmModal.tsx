"use client";

interface DeleteConfirmModalProps {
  productName: string;
  isOpen: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  productName,
  isOpen,
  loading,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="animate-fade-in w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-neutral-900">Emin misiniz?</h3>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          <span className="font-semibold text-neutral-900">{productName}</span>{" "}
          kalici olarak silinecek. Bu islem geri alinamaz.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 rounded-2xl border border-neutral-200 py-3 text-sm font-semibold text-neutral-700"
          >
            Vazgec
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 rounded-2xl bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
          >
            {loading ? "Siliniyor..." : "Evet, Sil"}
          </button>
        </div>
      </div>
    </div>
  );
}
