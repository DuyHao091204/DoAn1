import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SaleOrderList() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // ==============================
  // Load danh sách đơn bán
  // ==============================
  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/sales/order");
      const data = await res.json();

      console.log("SALE ORDERS:", data);

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load sale orders failed", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ==============================
  // Xoá đơn bán
  // ==============================
  const remove = async (id: number) => {
    const ok = confirm(`Bạn có chắc muốn xoá đơn #${id}?`);
    if (!ok) return;

    try {
      setDeletingId(id);
      await fetch(`http://localhost:3000/sales/order/${id}`, {
        method: "DELETE",
      });
      await load();
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-gray-300">
        Đang tải danh sách đơn bán...
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-lg font-semibold text-white mb-4">
        Danh sách đơn bán
      </h2>

      {orders.length === 0 ? (
        <p className="text-gray-400 italic">Chưa có đơn bán nào.</p>
      ) : (
        <table className="w-full text-sm text-gray-200 border-separate border-spacing-y-2">
          <thead>
            <tr className="text-gray-400 text-xs uppercase">
              <th className="text-left px-3">Mã đơn</th>
              <th className="text-right px-3">SL</th>
              <th className="text-right px-3">Giảm</th>
              <th className="text-right px-3">Tổng</th>
              <th className="text-center px-3">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                className="bg-gray-700/40 hover:bg-gray-700 transition rounded-lg"
              >
                <td className="px-3 py-3 font-medium">#{o.id}</td>

                <td className="px-3 py-3 text-right">{o.totalItems}</td>

                <td className="px-3 py-3 text-right">
                  {Number(o.discount).toLocaleString()}
                </td>

                <td className="px-3 py-3 text-right font-semibold text-green-400">
                  {Number(o.total).toLocaleString()}
                </td>

                <td className="px-3 py-3">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => navigate(`/sales/order/${o.id}`)}
                      className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg"
                    >
                      Xem
                    </button>

                    <button
                      onClick={() => navigate(`/sales/order/${o.id}/edit`)}
                      className="px-3 py-1.5 text-xs bg-yellow-600 text-white rounded-lg"
                    >
                      Sửa
                    </button>

                    <button
                      disabled={deletingId === o.id}
                      onClick={() => remove(o.id)}
                      className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg disabled:opacity-50"
                    >
                      {deletingId === o.id ? "Đang xoá..." : "Xoá"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
