import { X, Package } from "lucide-react";

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: any;
}

export default function ProductDetailModal({
  isOpen,
  onClose,
  product,
}: ProductDetailModalProps) {
  if (!isOpen || !product) return null;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN").format(price || 0) + " ₫";

  const isActive =
    product.status === "Đang hoạt động" || product.status === "Hoạt động";

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-hidden shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Package size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 truncate">
                Chi tiết sản phẩm
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Mã SKU: {product.sku || "—"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400 mb-1">Tên sản phẩm</p>
              <h3 className="text-lg font-semibold text-slate-900">
                {product.name}
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-500">Đơn giá</span>
            <span className="text-2xl font-bold text-slate-900">
              {formatPrice(product.price)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 mb-1">Danh mục</p>
              <p className="font-medium text-slate-800">
                {product.category && product.category !== "Không có"
                  ? product.category
                  : "—"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 mb-1">Nhà cung cấp</p>
              <p className="font-medium text-slate-800">
                {product.supplier && product.supplier !== "Không có"
                  ? product.supplier
                  : "—"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 mb-1">Đơn vị tính</p>
              <p className="font-medium text-slate-800">{product.unit || "—"}</p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 mb-1">Tồn tối thiểu</p>
              <p className="font-medium text-slate-800">
                {product.minThreshold ?? 0} {product.unit || ""}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">Mô tả</p>
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-sm text-slate-600 leading-relaxed">
              {product.description && product.description !== "Không có"
                ? product.description
                : "Chưa có mô tả cho sản phẩm này."}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
