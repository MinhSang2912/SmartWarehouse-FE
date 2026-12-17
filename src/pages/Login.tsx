import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Boxes, Eye, EyeOff, Lock, User, AlertCircle, ShieldCheck, BarChart3, ClipboardList } from "lucide-react";
import { useAuthStore } from "../store/authStore";

export default function Login() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const role = await login(username, password);

      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else if (role === "manager") {
        navigate("/manager", { replace: true });
      } else if (role === "staff") {
        navigate("/staff", { replace: true });
      }
    } catch (err: any) {
      const errorMessage =
        err.message || "Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng thử lại.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-stretch">
      {/* Cột trái — Giới thiệu hệ thống (Desktop) */}
      <div className="hidden lg:flex lg:w-[52%] bg-slate-900 relative overflow-hidden flex-col justify-between p-14 text-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Thương hiệu */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-950/40">
            <Boxes size={22} className="text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">SmartWarehouse</p>
            <p className="text-xs text-slate-400">Hệ thống quản lý kho hàng</p>
          </div>
        </div>

        {/* Nội dung chính */}
        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Vận hành kho hàng{" "}
            <span className="text-blue-400">rõ ràng và chính xác.</span>
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Theo dõi tồn kho theo thời gian thực, kiểm soát quy trình nhập xuất và
            phân quyền chặt chẽ giữa Quản trị viên, Quản lý kho và Nhân viên.
          </p>

          <div className="pt-4 space-y-3.5">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <BarChart3 size={16} className="text-blue-400" />
              </div>
              <span>Cảnh báo tồn kho thấp tự động theo từng kho</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <ClipboardList size={16} className="text-blue-400" />
              </div>
              <span>Quy trình lập phiếu, phê duyệt và xác nhận giao nhận minh bạch</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck size={16} className="text-blue-400" />
              </div>
              <span>Phân quyền rõ ràng theo vai trò sử dụng</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} SmartWarehouse. Bảo lưu mọi quyền.
        </p>
      </div>

      {/* Cột phải — Form đăng nhập */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20">
        <div className="w-full max-w-md mx-auto">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <Boxes size={20} className="text-white" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900">SmartWarehouse</span>
              <p className="text-xs text-slate-500">Hệ thống quản lý kho</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 sm:p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Đăng nhập hệ thống
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Nhập tài khoản được cấp để tiếp tục làm việc.
              </p>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-slate-800 placeholder:text-slate-400"
                    placeholder="Nhập tên đăng nhập"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full pl-10 pr-11 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-slate-800 placeholder:text-slate-400"
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-xl shadow-sm transition-all active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  "Đăng nhập"
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-400">
              Chưa có tài khoản? Vui lòng liên hệ Quản trị viên để được cấp quyền truy cập.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
