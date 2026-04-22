// import { Bell } from "lucide-react";
// import { useAuthStore } from "../../store/authStore";

export default function Header() {
  // const user = useAuthStore((state) => state.user);

  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-6 gap-4 shrink-0">
      <h1 className="flex-1 text-base font-semibold text-gray-800">
        Trang Quản Lý
      </h1>
      <span className="text-xs text-gray-400 hidden sm:block">{today}</span>
      <div className="flex items-center gap-2">
        {/* <button className="relative w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
          <Bell size={14} className="text-gray-500" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button> */}
        {/* <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
          <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-semibold">
            {user?.username?.slice(0, 2).toUpperCase() || "MG"}
          </div>
          <span className="text-xs font-medium text-gray-700 hidden sm:block">
            {user?.username}
          </span>
        </div> */}
      </div>
    </header>
  );
}
