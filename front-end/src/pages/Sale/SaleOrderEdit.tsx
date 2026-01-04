import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

/* ===============================
   TYPES
================================ */
type CartItem = {
  productId: number;
  qty: number;
  price: number; // GIÁ DB – KHÔNG CHO SỬA
  product: {
    name: string;
    sku: string;
    barcode?: string;
  };
};

export default function SaleOrderEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [discount, setDiscount] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [keyword, setKeyword] = useState("");
  const [barcode, setBarcode] = useState("");
  const [searchResult, setSearchResult] = useState<any[]>([]);

  /* ===============================
     LOAD ĐƠN BÁN CŨ
  ================================ */
  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const res = await fetch(`http://localhost:3000/sales/order/${id}`);
      const data = await res.json();

      setDiscount(Number(data.discount) || 0);

      setCart(
        data.items.map((it: any) => ({
          productId: it.productId,
          qty: it.qty,
          price: Number(it.product.price), // 🔥 GIÁ DB
          product: {
            name: it.product.name,
            sku: it.product.sku,
            barcode: it.product.barcode,
          },
        }))
      );

      setLoading(false);
    };

    load();
  }, [id]);

  /* ===============================
     SEARCH THEO TÊN
  ================================ */
  useEffect(() => {
    if (!keyword) {
      setSearchResult([]);
      return;
    }

    const t = setTimeout(async () => {
      const res = await fetch(
        `http://localhost:3000/products/search?keyword=${keyword}`
      );
      const data = await res.json();
      setSearchResult(data);
    }, 300);

    return () => clearTimeout(t);
  }, [keyword]);

  /* ===============================
     ADD PRODUCT (COMMON)
  ================================ */
  const addProduct = (p: any) => {
    setCart((prev) => {
      const exist = prev.find((i) => i.productId === p.id);
      if (exist) {
        return prev.map((i) =>
          i.productId === p.id ? { ...i, qty: i.qty + 1 } : i
        );
      }

      return [
        ...prev,
        {
          productId: p.id,
          qty: 1,
          price: Number(p.price), // 🔥 GIÁ DB
          product: {
            name: p.name,
            sku: p.sku,
            barcode: p.barcode,
          },
        },
      ];
    });
  };

  /* ===============================
     ADD BY BARCODE
  ================================ */
  const addByBarcode = async (code: string) => {
    if (!code) return;

    const res = await fetch(`http://localhost:3000/products/barcode/${code}`);

    if (!res.ok) {
      alert("Không tìm thấy sản phẩm");
      return;
    }

    const p = await res.json();
    addProduct(p);
    setBarcode("");
  };

  /* ===============================
     UPDATE QTY
  ================================ */
  const updateQty = (index: number, qty: number) => {
    if (qty < 1) return;
    setCart((prev) => {
      const next = [...prev];
      next[index].qty = qty;
      return next;
    });
  };

  /* ===============================
     REMOVE ITEM
  ================================ */
  const removeItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  /* ===============================
     TOTAL
  ================================ */
  const subTotal = useMemo(
    () => cart.reduce((s, i) => s + i.qty * i.price, 0),
    [cart]
  );

  const total = Math.max(subTotal - discount, 0);

  /* ===============================
     SAVE
  ================================ */
  const save = async () => {
    if (cart.length === 0) {
      alert("Đơn bán phải có ít nhất 1 sản phẩm");
      return;
    }

    setSaving(true);

    await fetch(`http://localhost:3000/sales/order/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        discount,
        total,
        items: cart.map((i) => ({
          productId: i.productId,
          qty: i.qty, // ❗ KHÔNG GỬI PRICE
        })),
      }),
    });

    setSaving(false);
    navigate(`/sales/order/${id}`);
  };

  /* ===============================
     UI
  ================================ */
  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-gray-300">
        Đang tải đơn bán...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">Sửa đơn bán #{id}</h2>

        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg"
        >
          Quay lại
        </button>
      </div>

      {/* SEARCH */}
      <div className="bg-gray-800 p-4 rounded-xl space-y-3">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Nhập tên sản phẩm..."
          className="w-full bg-gray-700 text-white px-3 py-2 rounded"
        />

        <input
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addByBarcode(barcode);
          }}
          placeholder="Quét barcode..."
          className="w-full bg-gray-700 text-white px-3 py-2 rounded"
        />

        {searchResult.length > 0 && (
          <div className="bg-gray-700 rounded">
            {searchResult.map((p) => (
              <div
                key={p.id}
                onClick={() => addProduct(p)}
                className="px-3 py-2 hover:bg-gray-600 cursor-pointer"
              >
                {p.name} ({p.sku})
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CART */}
      <div className="bg-gray-800 p-6 rounded-xl">
        {cart.length === 0 ? (
          <p className="text-gray-400">Chưa có sản phẩm</p>
        ) : (
          <table className="w-full text-sm text-gray-200">
            <thead>
              <tr className="text-gray-400">
                <th>Tên SP</th>
                <th className="text-center">SKU</th>
                <th className="text-right">SL</th>
                <th className="text-right">Đơn giá</th>
                <th className="text-right">Thành tiền</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {cart.map((i, idx) => (
                <tr key={idx} className="border-t border-gray-700">
                  <td>{i.product.name}</td>
                  <td className="text-center">{i.product.sku}</td>

                  <td className="text-right">
                    <input
                      type="number"
                      min={1}
                      value={i.qty}
                      onChange={(e) => updateQty(idx, Number(e.target.value))}
                      className="w-20 text-right bg-gray-700 px-2 py-1 rounded"
                    />
                  </td>

                  <td className="text-right">{i.price.toLocaleString()}</td>

                  <td className="text-right text-green-400 font-semibold">
                    {(i.qty * i.price).toLocaleString()}
                  </td>

                  <td className="text-center">
                    <button
                      onClick={() => removeItem(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* TOTAL */}
      <div className="bg-gray-800 p-6 rounded-xl space-y-3">
        <div className="flex justify-between text-gray-300">
          <span>Tạm tính</span>
          <span>{subTotal.toLocaleString()}</span>
        </div>

        <div className="flex justify-between items-center">
          <span>Giảm giá</span>
          <input
            type="number"
            min={0}
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
            className="w-32 text-right bg-gray-700 px-2 py-1 rounded"
          />
        </div>

        <div className="flex justify-between text-lg font-semibold text-green-400">
          <span>Tổng thanh toán</span>
          <span>{total.toLocaleString()}</span>
        </div>
      </div>

      {/* ACTION */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg"
        >
          Huỷ
        </button>

        <button
          disabled={saving}
          onClick={save}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg"
        >
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </div>
  );
}
