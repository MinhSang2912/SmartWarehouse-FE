import { useState } from "react";
import { CheckCircle, X } from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";

interface DeliverySuccessModalProps {
  receiptId: number;
  code: string;
  type: "import" | "export";
  originalData: any;
  onSuccess: () => void;
  onClose: () => void;
}

export default function DeliverySuccessModal({
  receiptId,
  code,
  type,
  originalData,
  onSuccess,
  onClose,
}: DeliverySuccessModalProps) {
  const [loading, setLoading] = useState(false);

  // Các trường form
  const [receiver, setReceiver] = useState("");
  const [carrier, setCarrier] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updateData = {
        ...originalData,
        status: "completed",
        receiver: receiver || originalData.receiver,
        carrier: carrier || originalData.carrier,
        receivedDate: receivedDate || new Date().toISOString(),
        description: description || originalData.description,
      };

      if (type === "import") {
        await importApi.updateImport(receiptId, updateData);
      } else {
        await exportApi.updateExport(receiptId, updateData);
      }

      alert(`✅ Đã cập nhật phiếu #${code} thành công`);
      onSuccess();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi cập nhật trạng thái"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-semibold text-green-700 flex items-center gap-2">
            <CheckCircle size={22} />
            Giao hàng thành công
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Người nhận */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Người nhận
            </label>
            <input
              type="text"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300"
              placeholder="Nhập tên người nhận"
              required
            />
          </div>

          {/* Người giao */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Người giao
            </label>
            <input
              type="text"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300"
              placeholder="Nhập tên người giao hàng"
              required
            />
          </div>

          {/* Ngày nhận hàng */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Ngày nhận hàng
            </label>
            <input
              type="date"
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Ghi chú
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300"
              placeholder="Ghi chú thêm..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium disabled:opacity-70"
            >
              {loading ? "Đang xử lý..." : "Xác nhận giao thành công"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
