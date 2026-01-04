import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type SaleStat = {
  month: number;
  year: number;
  qty: number; // thay saleCount
  revenue: number; // thay totalValue
  topProduct: string | null;
};

export default function SalesReportPage() {
  const [data, setData] = useState<SaleStat[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:3000/dashboard/sales-12-months")
      .then((res) => res.json())
      .then(setData);
  }, []);

  // Heatmap theo số đơn bán
  const heatColor = (count: number) => {
    if (count === 0) return "bg-gray-800";
    if (count === 1) return "bg-blue-900";
    if (count <= 3) return "bg-blue-700";
    if (count <= 7) return "bg-blue-500";
    return "bg-blue-400";
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Báo cáo bán hàng 12 tháng</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.map((item) => (
          <div
            key={`${item.month}-${item.year}`}
            onClick={() =>
              navigate(`/reports/sales/${item.year}/${item.month}`)
            }
            className={`p-4 rounded-xl cursor-pointer transition shadow-md border border-gray-700
              text-white hover:scale-[1.03] hover:shadow-lg ${heatColor(
                item.qty
              )}
            `}
          >
            <div className="text-lg font-semibold">
              {item.month}/{item.year}
            </div>

            <div className="mt-2 text-sm">
              <div className="opacity-80">Số sản phẩm bán:</div>
              <div className="font-bold">{item.qty}</div>
            </div>

            <div className="mt-1 text-sm">
              <div className="opacity-80">Doanh thu:</div>
              <div className="font-bold text-blue-300">
                {item.revenue.toLocaleString("vi-VN")}₫
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
