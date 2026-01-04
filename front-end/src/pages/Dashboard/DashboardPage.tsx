import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatCard from "../../components/StatCard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [latestPOs, setLatestPOs] = useState<any[]>([]);
  const [topSales, setTopSales] = useState<any[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);
  const [todaySales, setTodaySales] = useState<any[]>([]);

  const navigate = useNavigate();

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  // ==========================================
  // 📌 LOAD DỮ LIỆU DASHBOARD
  // ==========================================
  useEffect(() => {
    // 1. Stats
    fetch("http://localhost:3000/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats);
        setLatestPOs(data.latestPOs);
      });

    // 2. Top-selling tháng hiện tại
    fetch(
      `http://localhost:3000/dashboard/sales-by-month?year=${year}&month=${month}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTopSales(data.slice(0, 5));
      });

    fetch("http://localhost:3000/dashboard/sales-today")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTodaySales(data);
      });

    // 3. Revenue + Profit 12 tháng
    fetch("http://localhost:3000/dashboard/revenue-12-months")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const clean = data.map((m) => ({
            month: m.monthLabel,
            revenue: m.revenue,
            profit: m.profit,
            cost: m.revenue - m.profit, // chi phí
          }));
          setMonthlyRevenue(clean);
        }
      });
  }, []);

  if (!stats) return <div className="text-gray-300">Loading...</div>;

  return (
    <div className="space-y-10">
      {/* ======================= */}
      {/* ⭐ TIÊU ĐỀ + PHÍM TẮT */}
      {/* ======================= */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold mb-2">Dashboard</h2>

        <div className="flex gap-3">
          {/* Nút tạo đơn nhập */}
          <button
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            onClick={() => navigate("/upload-bill")}
          >
            <Plus size={18} />
            Tạo đơn nhập
          </button>

          {/* Nút tạo đơn bán */}
          <button
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
            onClick={() => navigate("/sales")}
          >
            <Plus size={18} />
            Tạo đơn bán
          </button>
        </div>
      </div>

      {/* ======================= */}
      {/* ⭐ THẺ THỐNG KÊ */}
      {/* ======================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Doanh thu hôm nay"
          value={stats.salesTodayValue}
          sub="VNĐ"
        />
        <StatCard label="Đơn bán hôm nay" value={stats.salesToday} />
        <StatCard label="Đơn bán tháng này" value={stats.salesMonth} />
        <StatCard label="Đơn nhập tháng này" value={stats.importMonth} />
      </div>

      {/* ======================= */}
      {/* ⭐ BIỂU ĐỒ DOANH THU + LỢI NHUẬN */}
      {/* ======================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-4 rounded-xl">
          <h3 className="font-semibold mb-3">Doanh thu & Lợi nhuận 12 tháng</h3>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" />

              <XAxis dataKey="month" stroke="#ccc" />
              <YAxis stroke="#ccc" />

              <Tooltip
                formatter={(v) => v.toLocaleString("vi-VN") + "₫"}
                contentStyle={{ background: "#1f2937", border: "none" }}
                labelStyle={{ color: "#fff" }}
              />

              {/* Chi phí (doanh thu - lợi nhuận) */}
              <Bar dataKey="cost" stackId="a" fill="#3b82f6" name="Chi phí" />

              {/* Lợi nhuận */}
              <Bar
                dataKey="profit"
                stackId="a"
                fill="#22c55e"
                name="Lợi nhuận"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Ô bên phải */}
        <div className="bg-gray-800 p-4 rounded-xl">
          <h3 className="font-semibold mb-3">Số lượng bán trong hôm nay</h3>

          {todaySales.length === 0 ? (
            <p className="text-gray-400">Hôm nay chưa có đơn bán</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-gray-400 border-b border-gray-700">
                <tr>
                  <th className="text-left py-2">Tên sản phẩm</th>

                  <th className="text-right">Số lượng</th>
                </tr>
              </thead>

              <tbody>
                {todaySales.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-gray-700 hover:bg-gray-700 transition"
                  >
                    <td className="py-2">{item.name}</td>

                    <td className="text-right font-semibold text-emerald-400">
                      {item.qty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ======================= */}
      {/* ⭐ 2 BẢNG DỮ LIỆU */}
      {/* ======================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Import Orders */}
        <div
          className="bg-gray-800 p-4 rounded-xl hover:bg-gray-700 cursor-pointer transition"
          onClick={() => navigate("/reports/imports")}
        >
          <h3 className="font-semibold mb-3">
            Đơn nhập mới nhất tháng {month}
          </h3>

          <table className="w-full text-sm">
            <thead className="text-gray-400 border-b border-gray-700">
              <tr>
                <th className="text-left py-2">PO</th>
                <th className="text-left">Nhà cung cấp</th>
                <th className="text-right">SL</th>
                <th className="text-right">Tổng tiền</th>
              </tr>
            </thead>

            <tbody>
              {latestPOs.map((po) => (
                <tr key={po.id} className="border-b border-gray-700">
                  <td className="py-2">{po.number}</td>
                  <td>{po.supplier}</td>
                  <td className="text-right">{po.totalQty}</td>
                  <td className="text-right">
                    {po.totalCost.toLocaleString("vi-VN")}₫
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Products */}
        <div
          className="bg-gray-800 p-4 rounded-xl hover:bg-gray-700 cursor-pointer transition"
          onClick={() => navigate("/reports/sales")}
        >
          <h3 className="font-semibold mb-3">
            Top 5 sản phẩm bán chạy tháng {month}
          </h3>

          {topSales.length === 0 ? (
            <p className="text-gray-400">Không có dữ liệu bán hàng</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-gray-400 border-b border-gray-700">
                <tr>
                  <th className="text-left py-2">Tên SP</th>
                  <th className="text-left">SKU</th>
                  <th className="text-right">SL</th>
                </tr>
              </thead>

              <tbody>
                {topSales.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-700">
                    <td className="py-2">{item.name}</td>
                    <td>{item.sku}</td>
                    <td className="text-right">{item.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
