import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function SaleDetailByMonthPage() {
  const { year, month } = useParams();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(
      `http://localhost:3000/dashboard/sales-details-by-month?year=${year}&month=${month}`
    )
      .then((res) => res.json())
      .then((json) => {
        console.log("API DATA:", json); // debug
        setData(json);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, [year, month]);

  if (loading) return <p className="text-gray-300">Đang tải...</p>;
  if (!data) return <p className="text-red-400">Không load được dữ liệu.</p>;

  const items = data.items ?? [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">
        Đơn bán tháng {month}/{year}
      </h2>

      {items.length === 0 ? (
        <p className="text-gray-400">Không có đơn bán trong tháng này.</p>
      ) : (
        <table className="w-full text-sm bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-700 text-gray-300">
            <tr>
              <th className="p-2 text-left">Sản phẩm</th>
              <th className="p-2 text-right">SL</th>
              <th className="p-2 text-right">Giá bán</th>
              <th className="p-2 text-right">Doanh thu</th>
              <th className="p-2 text-right">Ngày bán</th>
            </tr>
          </thead>

          <tbody>
            {items.map((s: any) => (
              <tr key={s.id} className="border-b border-gray-700">
                <td className="p-2">{s.productName}</td>

                <td className="p-2 text-right">{s.qty}</td>

                <td className="p-2 text-right">
                  {Number(s.price).toLocaleString("vi-VN")}₫
                </td>

                <td className="p-2 text-right">
                  {(s.qty * Number(s.price)).toLocaleString("vi-VN")}₫
                </td>

                <td className="p-2 text-right">
                  {new Date(s.soldAt).toLocaleString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
