import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ImportDetailByMonthPage() {
  const { year, month } = useParams();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(
      `http://localhost:3000/dashboard/imports-by-month?year=${year}&month=${month}`
    )
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      });
  }, [year, month]);

  if (loading) return <p className="text-gray-300">Đang tải...</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">
        Đơn nhập tháng {month}/{year}
      </h2>

      {data.length === 0 ? (
        <p className="text-gray-400">Không có đơn nhập trong tháng này.</p>
      ) : (
        <table className="w-full text-sm bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-700 text-gray-300">
            <tr>
              <th className="p-2 text-left">PO</th>
              <th className="p-2 text-left">Nhà cung cấp</th>
              <th className="p-2 text-right">SL</th>
              <th className="p-2 text-right">Tổng tiền</th>
              <th className="p-2 text-right">Ngày nhập</th>
            </tr>
          </thead>

          <tbody>
            {data.map((po) => (
              <tr key={po.id} className="border-b border-gray-700">
                <td className="p-2">{po.poNumber}</td>
                <td className="p-2">{po.supplier}</td>
                <td className="p-2 text-right">{po.totalQty}</td>
                <td className="p-2 text-right">
                  {po.totalAmount.toLocaleString("vi-VN")}₫
                </td>
                <td className="p-2 text-right">
                  {new Date(po.orderDate).toLocaleDateString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
