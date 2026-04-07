import { useAuthStore } from "../store/authStore";
import { useEffect, useState } from "react";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = useAuthStore((state) => state.token);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Đợi Zustand persist load xong token từ localStorage
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100); // hoặc dùng subscribe để chính xác hơn

    return () => clearTimeout(timer);
  }, []);

  // Nếu đang load → hiển thị loading (tránh flash redirect sai)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra đăng nhập...</p>
        </div>
      </div>
    );
  }

  // Không có token → chuyển về login
  // if (!token) {
  //   return <Navigate to="/login" replace />;
  // }

  // Có token → cho vào
  return <>{children}</>;
}
