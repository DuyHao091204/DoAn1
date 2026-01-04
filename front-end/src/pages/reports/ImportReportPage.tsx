import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type ImportStat = {
  month: number;
  year: number;
  poCount: number;
  totalValue: number;
};

export default function ImportReportPage() {
  const [data, setData] = useState<ImportStat[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:3000/dashboard/imports-12-months")
      .then((res) => res.json())
      .then(setData);
  }, []);

  // Hàm chọn màu heatmap theo số PO
  const heatColor = (count: number) => {
    if (count === 0) return "bg-gray-800";
    if (count === 1) return "bg-green-900";
    if (count <= 3) return "bg-green-700";
    if (count <= 7) return "bg-green-500";
    return "bg-green-400";
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Báo cáo nhập hàng 12 tháng</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.map((item) => (
          <div
            key={`${item.month}-${item.year}`}
            onClick={() =>
              navigate(`/reports/imports/${item.year}/${item.month}`)
            }
            className={`p-4 rounded-xl cursor-pointer transition shadow-md border border-gray-700 
              text-white hover:scale-[1.03] hover:shadow-lg ${heatColor(
                item.poCount
              )}
            `}
          >
            <div className="text-lg font-semibold">
              {item.month}/{item.year}
            </div>

            <div className="mt-2 text-sm">
              <div className="opacity-80">Số PO:</div>
              <div className="font-bold">{item.poCount}</div>
            </div>

            <div className="mt-1 text-sm">
              <div className="opacity-80">Tổng tiền:</div>
              <div className="font-bold text-green-300">
                {item.totalValue.toLocaleString("vi-VN")}₫
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
