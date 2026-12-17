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
      alert("Vui lòng nhập lý do giao thất bại.");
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

      alert(`Đã cập nhật trạng thái giao thất bại cho phiếu ${code}.`);
      onSuccess();
    } catch (err: any) {
      alert(err.response?.data?.message || "Không thể cập nhật trạng thái phiếu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-semibold text-red-600 flex items-center gap-2">
            <XCircle size={18} />
            Báo giao nhận thất bại
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">
              Lý do giao thất bại <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              placeholder="Mô tả lý do không thể hoàn thành giao nhận..."
              required
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-600 font-medium hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : "Xác nhận thất bại"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
