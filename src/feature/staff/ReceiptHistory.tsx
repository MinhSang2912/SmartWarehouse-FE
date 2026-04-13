import { useState, useEffect } from "react";
import { Search, RefreshCw, Eye } from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { useAuthStore } from "../../store/authStore";

type TabFilter = "all" | "import" | "export";

interface Receipt {
  id: number;
  type: "import" | "export";
  date: string;
  partner: string;
  warehouse: string;
  createdBy: string;
  note: string;
  status: string;
  raw: any;
}

export default function ReceiptHistory() {
  const user = useAuthStore((state) => state.user);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [impRes, expRes] = await Promise.all([
        importApi.getImports(),
        exportApi.getExports(),
      ]);

      const imports: Receipt[] = (impRes.data || impRes).map((i: any) => ({
        id: i.id,
        type: "import",
        date: i.createdAt || i.importDate || i.date || "",
        partner: i.supplierName || i.supplier?.name || "—",
        warehouse: i.warehouseName || i.warehouse?.name || "—",
        createdBy: i.userName || i.user?.username || i.createdBy || "—",
        note: i.note || "",
        status: i.status || "Hoàn thành",
        raw: i,
      }));

      const exports: Receipt[] = (expRes.data || expRes).map((e: any) => ({
        id: e.id,
        type: "export",
        date: e.createdAt || e.exportDate || e.date || "",
        partner: e.receiverName || e.receiver || "—",
        warehouse: e.warehouseName || e.warehouse?.name || "—",
        createdBy: e.userName || e.user?.username || e.createdBy || "—",
        note: e.note || "",
        status: e.status || "Hoàn thành",
        raw: e,
      }));

      // Gộp và sắp xếp mới nhất lên đầu
      const all = [...imports, ...exports].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
      setReceipts(all);
    } catch (err: any) {
      setError(
        "❌ " + (err.response?.data?.message || "Lỗi tải lịch sử phiếu"),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = receipts.filter((r) => {
    const matchTab = tab === "all" || r.type === tab;
    const matchSearch =
      String(r.id).includes(search) ||
      r.partner.toLowerCase().includes(search.toLowerCase()) ||
      r.createdBy.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const tabs: { key: TabFilter; label: string }[] = [
    { key: "all", label: "Tất cả" },
    { key: "import", label: "Phiếu nhập" },
    { key: "export", label: "Phiếu xuất" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Lịch sử lập phiếu
          </h2>
          <p className="text-sm text-gray-400">
            Tra cứu phiếu nhập xuất đã lập
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === t.key
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
              <span className="ml-1.5 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                {t.key === "all"
                  ? receipts.length
                  : receipts.filter((r) => r.type === t.key).length}
              </span>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 p-4 border-b border-gray-50">
          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Tìm theo ID, đối tác, người lập..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 bg-red-50 text-red-600 text-sm border-b border-red-100">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  ID
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Loại
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Thời gian
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Đối tác
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Kho
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Người lập
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                  Trạng thái
                </th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Không tìm thấy phiếu nào
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={`${r.type}-${r.id}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 font-medium">
                      #{r.id}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          r.type === "import"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.type === "import" ? "Nhập" : "Xuất"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {formatDate(r.date)}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.partner}</td>
                    <td className="px-4 py-3 text-gray-500">{r.warehouse}</td>
                    <td className="px-4 py-3 text-gray-500">{r.createdBy}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedReceipt(r)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-gray-800">
                Chi tiết phiếu #{selectedReceipt.id}
              </h3>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {Object.entries(selectedReceipt.raw).map(([key, val]) => (
                <div key={key} className="flex gap-3">
                  <span className="w-36 flex-shrink-0 text-xs font-medium text-gray-400 uppercase tracking-wide">
                    {key}
                  </span>
                  <span className="text-gray-700 break-all">
                    {typeof val === "object"
                      ? JSON.stringify(val)
                      : String(val ?? "—")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
