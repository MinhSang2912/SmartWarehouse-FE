import { useState } from "react";
import { XCircle, X } from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";

interface DeliveryFailedModalProps {
  receiptId: number;
  code: string;
  type: "import" | "export";
  originalData: any;
  onSuccess: () => void;
  onClose: () => void;
}

export default function DeliveryFailedModal({
  receiptId,
  code,
  type,
  originalData,
  onSuccess,
  onClose,
}: DeliveryFailedModalProps) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert("Vui lòng nhập lý do thất bại!");
      return;
    }

    setLoading(true);

    try {
      const updateData = {
        ...originalData,
        status: "failed",
        description: reason.trim(),
        failedReason: reason.trim(),
      };

      if (type === "import") {
        await importApi.updateImport(receiptId, updateData);
      } else {
        await exportApi.updateExport(receiptId, updateData);
      }

      alert(`✅ Đã cập nhật phiếu #${code} thành công`);
      onSuccess();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi cập nhật trạng thái"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-semibold text-red-700 flex items-center gap-2">
            <XCircle size={22} />
            Giao hàng thất bại
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Lý do thất bại
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-300"
              placeholder="Nhập lý do giao hàng thất bại..."
              required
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
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium disabled:opacity-70"
            >
              {loading ? "Đang xử lý..." : "Xác nhận thất bại"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
