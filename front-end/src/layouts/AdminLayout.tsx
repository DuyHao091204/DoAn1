import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex bg-gray-900 text-gray-100 min-h-screen">
      {/* Sidebar trái */}
      <Sidebar />

      {/* Nội dung bên phải */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <Header />

        {/* Nội dung trang (page con sẽ render tại đây) */}
        <main className="ml-64 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
