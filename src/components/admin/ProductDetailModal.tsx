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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-5 flex items-center justify-between">
          <div>
            <div className="text-sm opacity-80">Sản phẩm #{product.index}</div>
            <h2 className="text-xl font-semibold">Chi tiết sản phẩm</h2>
          </div>
          {/* Nút đóng được fix */}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-3xl leading-none hover:bg-white/20 rounded-full transition"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(92vh-130px)] space-y-6">
          <div>
            <div className="text-sm text-gray-500 mb-1">Tên sản phẩm</div>
            <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>
          </div>

          <div>
            <div className="text-sm text-gray-500 mb-1">SKU</div>
            <div className="font-mono text-lg font-medium text-gray-800 bg-gray-50 px-4 py-2 rounded-xl">
              {product.sku}
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-500 mb-1">Giá bán</div>
            <div className="text-4xl font-bold text-green-600">
              {formatPrice(product.price)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-sm text-gray-500">Đơn vị</div>
              <div className="font-medium text-gray-800">{product.unit}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Danh mục</div>
              <div className="font-medium text-gray-800">
                {product.category}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Nhà cung cấp</div>
              <div className="font-medium text-gray-800">
                {product.supplier}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Ngưỡng tồn tối thiểu</div>
              <div className="font-medium text-gray-800">
                {product.minThreshold} {product.unit}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Trạng thái</div>
              <div
                className={`inline-flex px-4 py-1 rounded-full text-sm font-medium ${
                  product.status === "Hoạt động"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {product.status}
              </div>
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-500 mb-2">Mô tả sản phẩm</div>
            <div className="bg-gray-50 border border-gray-100 p-5 rounded-xl text-gray-700 leading-relaxed">
              {product.description || "Không có mô tả cho sản phẩm này."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
