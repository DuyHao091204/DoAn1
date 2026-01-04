import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

type Invoice = {
  id: number;
  poNumber: string;
  createdAt: string;
  totalAmount: number;
};

export default function SupplierInvoicesPage() {
  const { id } = useParams<{ id: string }>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchInvoices = async () => {
    try {
      const res = await fetch(`http://localhost:3000/suppliers/${id}/invoices`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Lỗi tải hóa đơn");
      }

      setInvoices(data);
    } catch (err) {
      console.error(err);
      alert("Không thể tải danh sách hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* ===== HEADER ===== */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Hóa đơn theo nhà phân phối</h2>

        <Link to="/suppliers" className="text-sm text-gray-400 hover:underline">
          ← Quay lại danh sách nhà phân phối
        </Link>
      </div>

      {/* ===== TABLE ===== */}
      <div className="bg-gray-800 rounded-xl p-4">
        {loading ? (
          <p className="text-sm text-gray-400">Đang tải dữ liệu...</p>
        ) : invoices.length === 0 ? (
          <p className="text-sm text-gray-400">
            Nhà phân phối này chưa có hóa đơn nào
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-gray-400 border-b border-gray-700">
              <tr>
                <th className="text-left py-2">Số hóa đơn</th>
                <th className="text-left">Ngày tạo</th>
                <th className="text-right">Tổng tiền</th>
                <th className="text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-800">
                  <td className="py-2 font-medium">{inv.poNumber}</td>
                  <td>{new Date(inv.createdAt).toLocaleDateString("vi-VN")}</td>
                  <td className="text-right font-medium">
                    {inv.totalAmount.toLocaleString("vi-VN")} ₫
                  </td>
                  <td className="text-right">
                    <Link
                      to={`/purchase-orders/${inv.id}`}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Xem chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
