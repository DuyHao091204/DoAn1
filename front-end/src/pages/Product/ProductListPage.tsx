import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function ProductListPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:3000/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi tải sản phẩm:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-sm">Đang tải dữ liệu...</p>;

  // function format price safely
  const fmt = (v: any) =>
    v == null || v === "" ? "—" : Number(v).toLocaleString("vi-VN") + "₫";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Sản phẩm</h2>

        <Link
          to="/products/new"
          className="px-4 py-2 rounded-md bg-blue-600 text-sm font-medium"
        >
          + Thêm sản phẩm
        </Link>
      </div>

      <div className="bg-gray-800 rounded-xl p-4">
        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2">SKU</th>
              <th className="text-left">Tên SP</th>
              {/* Đã XÓA 2 cột */}
              <th className="text-right">Giá nhập</th>
              <th className="text-right">Giá bán</th>
              <th className="text-right">Tồn kho</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-gray-800">
                <td className="py-2">{p.sku}</td>
                <td>{p.name}</td>

                {/* GIÁ NHẬP */}
                <td className="text-right">{fmt(p.costPrice)}</td>

                {/* GIÁ BÁN – FIX NaN */}
                <td className="text-right">{fmt(p.price)}</td>

                {/* TỒN KHO */}
                <td className="text-right">{p.stock ?? 0}</td>

                <td className="text-right">
                  <Link
                    to={`/products/${p.id}`}
                    className="text-xs text-blue-400 hover:underline"
                  >
                    Sửa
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
