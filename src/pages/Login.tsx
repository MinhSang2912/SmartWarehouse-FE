import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function Login() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(""); // Reset lỗi cũ

    try {
      const role = await login(username, password);

      // Điều hướng theo role
      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else if (role === "manager") {
        navigate("/manager", { replace: true });
      } else if (role === "staff") {
        navigate("/staff", { replace: true });
      }
    } catch (err: any) {
      const errorMessage =
        err.message || "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại sau.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-stretch font-sans">
      {/* CỘT TRÁI - Hình ảnh (chỉ hiện trên desktop) */}
      <div className="hidden lg:flex lg:w-3/5 bg-blue-600 relative overflow-hidden flex-col justify-center px-16">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-500 rounded-full opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-blue-400 rounded-full opacity-30 blur-3xl"></div>

        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl">
              <svg
                className="w-7 h-7 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight uppercase">
              SmartWarehouse
            </h1>
          </div>

          <h2 className="text-5xl font-extrabold text-white leading-tight mb-6">
            Quản lý kho bãi <br />
            <span className="text-blue-200">thời gian thực.</span>
          </h2>
          <p className="text-blue-100 text-lg leading-relaxed mb-8 opacity-90">
            Hệ thống quản lý thông minh giúp tối ưu hóa không gian, nhân lực và
            quy trình vận hành kho vận của bạn.
          </p>
        </div>
      </div>

      {/* CỘT PHẢI - Form đăng nhập */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-20 lg:px-24 bg-gray-50/50">
        <div className="max-w-md w-full mx-auto">
          {/* Logo trên mobile */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <span className="font-bold text-xl">SmartWarehouse</span>
          </div>

          <div className="mb-10">
            <h3 className="text-3xl font-extrabold text-gray-900 mb-2">
              Đăng nhập
            </h3>
            <p className="text-gray-500 font-medium">
              Vui lòng nhập thông tin để truy cập hệ thống.
            </p>
          </div>

          {/* Hiển thị thông báo lỗi từ backend */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">
                Tên đăng nhập
              </label>
              <input
                className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-gray-800 placeholder:text-gray-400"
                placeholder="Ví dụ: admin_kho"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-bold text-gray-700">
                  Mật khẩu
                </label>
                {/* <a
                  href="#"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  Quên mật khẩu?
                </a> */}
              </div>
              <input
                type="password"
                className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-gray-800 placeholder:text-gray-400"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* <div className="flex items-center gap-2 px-1">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label
                htmlFor="remember"
                className="text-sm text-gray-600 font-medium"
              >
                Ghi nhớ đăng nhập
              </label>
            </div> */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 transition-all duration-300 active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ĐANG ĐĂNG NHẬP...
                </>
              ) : (
                "ĐĂNG NHẬP NGAY"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Bạn mới tham gia?{" "}
            <Link
              to="/register"
              className="text-blue-600 font-bold hover:underline"
            >
              Yêu cầu cấp tài khoản
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
