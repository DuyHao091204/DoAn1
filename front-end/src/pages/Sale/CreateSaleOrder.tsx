import { useState } from "react";
import { useNavigate } from "react-router-dom";

type Product = {
  id: number;
  name: string;
  price: number;
  barcode: string | null;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  qty: number;
};

export default function CreateSaleOrder() {
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [barcode, setBarcode] = useState("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const navigate = useNavigate();

  // ============================
  // 🔍 TÌM SẢN PHẨM THEO TÊN
  // ============================
  const handleSearch = async (value: string) => {
    setSearch(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3000/sales/search?keyword=${value}`
      );

      if (!res.ok) {
        setSuggestions([]);
        return;
      }

      const data = await res.json();
      setSuggestions(data);
    } catch {
      setSuggestions([]);
    }
  };

  // ============================
  // ➕ THÊM SP VÀO GIỎ
  // ============================
  const addItem = (p: Product) => {
    setItems((prev) => {
      const exist = prev.find((i) => i.id === p.id);
      if (exist)
        return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));

      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    });

    setSearch("");
    setSuggestions([]);
  };

  // ============================
  // 🔫 QUÉT BARCODE
  // ============================
  const scanBarcode = async () => {
    if (!barcode.trim()) return;

    const url = `http://localhost:3000/sales/scan?barcode=${barcode}`;

    const res = await fetch(url);

    if (!res.ok) {
      alert("❌ Barcode không tồn tại");
      setBarcode("");
      return;
    }

    const p = await res.json();
    addItem(p);
    setBarcode("");
  };

  // ============================
  // 🔢 CẬP NHẬT SỐ LƯỢNG
  // ============================
  const updateQty = (id: number, qty: number) => {
    if (qty < 1) return;
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  };

  // ============================
  // ❌ XOÁ SP
  // ============================
  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // ============================
  // 📊 TÍNH TỔNG
  // ============================
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const finalTotal = subtotal - discount;

  // ============================
  // 💾 LƯU ĐƠN BÁN
  // ============================
  const saveOrder = async () => {
    if (items.length === 0) return alert("Chưa có sản phẩm!");

    const payload = {
      items: items.map((it) => ({
        productId: it.id,
        qty: it.qty,
        price: it.price,
      })),
      discount,
      total: finalTotal,
    };

    const res = await fetch("http://localhost:3000/sales/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      alert("❌ Lỗi: " + err.message);
      return;
    }

    const data = await res.json(); // 👈 { id }

    // ✅ CHUYỂN SANG TRANG CHI TIẾT ĐƠN BÁN
    navigate(`/sales/order/${data.id}`);
  };

  return (
    <div className="space-y-6">
      {/* SEARCH + BARCODE */}
      <div className="bg-gray-800 p-4 rounded-xl space-y-4">
        {/* SEARCH */}
        <div>
          <label className="text-sm text-gray-400">Tìm sản phẩm</label>
          <input
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Nhập tên sản phẩm..."
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
          />
        </div>

        {suggestions.length > 0 && (
          <div className="bg-gray-900 border border-gray-700 rounded p-2 max-h-60 overflow-y-auto">
            {suggestions.map((p) => (
              <div
                key={p.id}
                onClick={() => addItem(p)}
                className="p-2 hover:bg-gray-700 cursor-pointer text-sm"
              >
                {p.name} — {p.price.toLocaleString()}₫
              </div>
            ))}
          </div>
        )}

        {/* BARCODE */}
        <div>
          <label className="text-sm text-gray-400">Quét barcode</label>
          <input
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && scanBarcode()}
            placeholder="Nhập barcode..."
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
          />
        </div>
      </div>

      {/* CART */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="font-semibold mb-4">Giỏ hàng</h3>

        {items.length === 0 ? (
          <p className="text-gray-400 text-sm">Chưa có sản phẩm.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-gray-400 border-b border-gray-700">
              <tr>
                <th className="text-left py-2">Tên SP</th>
                <th className="text-right">SL</th>
                <th className="text-right">Giá</th>
                <th className="text-right">Tổng</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-gray-700">
                  <td className="py-2">{it.name}</td>

                  <td className="text-right">
                    <input
                      type="number"
                      value={it.qty}
                      onChange={(e) => updateQty(it.id, Number(e.target.value))}
                      className="w-16 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-right"
                    />
                  </td>

                  <td className="text-right">{it.price.toLocaleString()}₫</td>

                  <td className="text-right">
                    {(it.qty * it.price).toLocaleString()}₫
                  </td>

                  <td className="text-right">
                    <button
                      onClick={() => removeItem(it.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* DISCOUNT + TOTAL */}
        <div className="flex justify-end mt-4 space-x-6">
          <div>
            <label className="text-sm text-gray-400">Giảm giá (₫)</label>
            <input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="w-32 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-right"
            />
          </div>

          <div>
            <div className="text-sm text-gray-400">Tổng tiền</div>
            <div className="text-xl font-semibold">
              {finalTotal.toLocaleString()}₫
            </div>
          </div>
        </div>

        {/* BUTTON SAVE */}
        <div className="flex justify-end mt-4">
          <button
            onClick={saveOrder}
            className="px-4 py-2 bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Lưu đơn bán
          </button>
        </div>
      </div>
    </div>
  );
}
