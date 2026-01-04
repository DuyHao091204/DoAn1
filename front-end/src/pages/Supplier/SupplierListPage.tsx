import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

type Supplier = {
  id: number;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
  invoiceCount: number;
};

export default function SupplierListPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch("http://localhost:3000/suppliers");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Lỗi tải nhà cung cấp");
      }

      setSuppliers(data);
    } catch (err) {
      console.error(err);
      alert("Không thể tải danh sách nhà cung cấp");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Nhà phân phối</h2>
        <Link
          to="/suppliers/new"
          className="px-4 py-2 rounded-md bg-blue-600 text-sm font-medium"
        >
          + Thêm nhà phân phối
        </Link>
      </div>

      <div className="bg-gray-800 rounded-xl p-4">
        {loading ? (
          <p className="text-sm text-gray-400">Đang tải dữ liệu...</p>
        ) : suppliers.length === 0 ? (
          <p className="text-sm text-gray-400">Chưa có nhà phân phối</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-gray-400 border-b border-gray-700">
              <tr>
                <th className="text-left py-2">Tên NCC</th>
                <th className="text-left">Điện thoại</th>
                <th className="text-center">Số hóa đơn</th>
                <th className="text-left">Địa chỉ</th>
                <th className="text-right">Ngày tạo</th>
                <th className="text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id} className="border-b border-gray-800">
                  <td className="py-2">{s.name}</td>
                  <td>{s.phone || "-"}</td>
                  <td className="text-center font-medium">{s.invoiceCount}</td>
                  <td>{s.address || "-"}</td>
                  <td className="text-right text-xs text-gray-400">
                    {new Date(s.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="text-right space-x-2">
                    <Link
                      to={`/suppliers/${s.id}/invoices`}
                      className="text-xs text-green-400 hover:underline"
                    >
                      Xem
                    </Link>
                    <Link
                      to={`/suppliers/${s.id}`}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Sửa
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
