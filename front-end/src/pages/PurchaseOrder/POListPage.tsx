import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";

type PO = {
  id: number;
  poNumber: string;
  supplier: string;
  totalQty: number;
  totalAmount: number;
  status:
    | "pending"
    | "received"
    | "cancelled"
    | "success"
    | "error"
    | "completed";
  orderDate: string;
};

export default function POListPage() {
  const [pos, setPos] = useState<PO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:3000/purchase-orders")
      .then((res) => res.json())
      .then((data) => {
        setPos(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Đơn Nhập</h2>

        <button className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-sm font-medium">
          + Tạo PO thủ công
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl p-4">
        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2 w-12">#</th>
              <th className="text-left">Số hóa đơn</th>
              <th className="text-left">Nhà cung cấp</th>
              <th className="text-right">SL</th>
              <th className="text-right">Tổng tiền</th>
              <th className="text-center">Trạng thái</th>
              <th className="text-right">Ngày tạo</th>
              <th className="text-center w-20"></th>
            </tr>
          </thead>

          <tbody>
            {pos.map((po, index) => (
              <tr key={po.id} className="border-b border-gray-700">
                {/* STT */}
                <td className="py-2">{index + 1}</td>

                {/* Số hóa đơn */}
                <td>{po.poNumber}</td>

                {/* NCC */}
                <td>{po.supplier}</td>

                {/* SL */}
                <td className="text-right">{po.totalQty}</td>

                {/* Tổng tiền */}
                <td className="text-right">
                  {Number(po.totalAmount).toLocaleString("vi-VN")}₫
                </td>

                {/* Trạng thái */}
                <td className="text-center">
                  <StatusBadge status={po.status} />
                </td>

                {/* Ngày tạo */}
                <td className="text-right">
                  {new Date(po.orderDate).toLocaleDateString("vi-VN")}
                </td>

                {/* Nút Xem */}
                <td className="text-center">
                  <Link
                    to={`/purchase-orders/${po.id}`}
                    className="px-3 py-1 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-xs"
                  >
                    Xem
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
