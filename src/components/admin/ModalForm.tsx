import { useState, useEffect } from "react";
import { X } from "lucide-react";

interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "email" | "number" | "textarea" | "select" | "date";
  placeholder?: string;
  required?: boolean;
  options?: { value: string | number; label: string }[];
}

interface AdminModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  fields: FieldConfig[];
  initialData?: Record<string, any>;
  onSubmit: (data: Record<string, any>) => Promise<void> | void;
  submitLabel?: string;
  accentColor?: "blue" | "violet" | "indigo";
}

export default function AdminModalForm({
  isOpen,
  onClose,
  title,
  fields,
  initialData = {},
  onSubmit,
  submitLabel = "Lưu thay đổi",
  accentColor = "blue",
}: AdminModalFormProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || {});
    }
  }, [isOpen, initialData]);

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      alert(err.response?.data?.message || "Đã xảy ra lỗi khi lưu dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const focusClass =
    accentColor === "violet"
      ? "focus:border-violet-500 focus:ring-violet-500/15"
      : accentColor === "indigo"
        ? "focus:border-indigo-500 focus:ring-indigo-500/15"
        : "focus:border-blue-500 focus:ring-blue-500/15";

  const buttonClass =
    accentColor === "violet"
      ? "bg-violet-600 hover:bg-violet-700"
      : accentColor === "indigo"
        ? "bg-indigo-600 hover:bg-indigo-700"
        : "bg-blue-600 hover:bg-blue-700";

  const inputBase = `w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-800 placeholder:text-slate-400 outline-none focus:ring-4 transition-all ${focusClass}`;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Content */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          {fields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  value={formData[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder || `Nhập ${field.label.toLowerCase()}`}
                  required={field.required}
                  rows={3}
                  className={`${inputBase} resize-y`}
                />
              ) : field.type === "select" ? (
                <select
                  value={formData[field.key] ?? ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  required={field.required}
                  className={inputBase}
                >
                  <option value="">-- Chọn {field.label.toLowerCase()} --</option>
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "date" ? (
                <input
                  type="date"
                  value={
                    formData[field.key] ? formData[field.key].split("T")[0] : ""
                  }
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  required={field.required}
                  className={inputBase}
                />
              ) : (
                <input
                  type={field.type}
                  value={formData[field.key] ?? ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder || `Nhập ${field.label.toLowerCase()}`}
                  required={field.required}
                  className={inputBase}
                />
              )}
            </div>
          ))}

          {/* Footer Buttons */}
          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 text-sm font-medium text-white rounded-xl transition-colors disabled:opacity-60 ${buttonClass}`}
            >
              {loading ? "Đang lưu..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
