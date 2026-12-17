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

      alert(`Đã xác nhận hoàn thành phiếu ${code}.`);
      onSuccess();
    } catch (err: any) {
      alert(err.response?.data || "Không thể cập nhật trạng thái phiếu.");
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
          <h3 className="text-base font-semibold text-emerald-700 flex items-center gap-2">
            <CheckCircle size={18} />
            Xác nhận giao nhận thành công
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
              Người nhận hàng <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              placeholder="Nhập họ tên người nhận"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">
              Người giao / Đơn vị vận chuyển <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              placeholder="Nhập tên người giao hoặc đơn vị vận chuyển"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">
              Ngày giao nhận <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">
              Ghi chú
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              placeholder="Nhập ghi chú thêm (nếu có)..."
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : "Xác nhận hoàn thành"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
