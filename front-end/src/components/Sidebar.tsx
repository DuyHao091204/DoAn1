import { NavLink } from "react-router-dom";

const linkClass =
  "px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition";

export default function Sidebar() {
  return (
    <aside
      className="
        fixed              /* cố định sidebar */
        left-0 top-0       /* neo vào góc trái */
        w-64 
        h-screen           /* chiếm toàn bộ chiều cao màn hình */
        bg-gray-800 
        flex flex-col 
        p-5 
        overflow-y-auto    /* nếu menu dài -> sidebar có scroll riêng */
        z-50               /* đảm bảo không bị các element khác đè */
      "
    >
      <h1 className="text-2xl font-bold mb-8">RFID Admin</h1>

      <nav className="flex flex-col gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/upload-bill"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Upload Hóa Đơn
        </NavLink>

        <NavLink
          to="/purchase-orders"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Đơn Nhập
        </NavLink>

        <NavLink
          to="/products"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Sản Phẩm
        </NavLink>

        <NavLink
          to="/suppliers"
          className={({ isActive }) =>
            `${linkClass} ${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Nhà Cung Cấp
        </NavLink>

        <NavLink
          to="/sales"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Bán Hàng
        </NavLink>
      </nav>
    </aside>
  );
}
