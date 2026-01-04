import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

/* ===============================
   TYPES
================================ */
type ReviewItem = {
  id: number;
  name: string;
  qty: number;
  unitPrice: number; // giá nhập
  total: number;

  productId?: number | null;
  sku?: string | null;
  previewSku?: string | null;
  status: "MATCH" | "NEW";

  sellingPrice: number;
  manualSellingPrice: boolean;
};

/* ===============================
   HELPERS
================================ */
const API_BASE = "http://localhost:3000";

const parseOcrDate = (raw: string) => {
  if (!raw) return new Date().toISOString().split("T")[0];
  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return new Date().toISOString().split("T")[0];
  const [_, d, mth, y] = m;
  return `${y}-${mth.padStart(2, "0")}-${d.padStart(2, "0")}`;
};

const roundUpToThousand = (price: number) => Math.ceil(price / 1000) * 1000;

/* ===============================
   COMPONENT
================================ */
export default function ReviewBillPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const ocrData = state?.ocrData;
  const previewImage = state?.previewImage;

  /* ===============================
     SUPPLIER / INVOICE
  ================================ */
  const [supplier, setSupplier] = useState(ocrData?.supplier ?? "");
  const [supplierAddress, setSupplierAddress] = useState(
    ocrData?.address ?? ""
  );
  const [supplierPhone, setSupplierPhone] = useState(ocrData?.phone ?? "");
  const [billNumber, setBillNumber] = useState(ocrData?.invoice_no ?? "");
  const [billDate, setBillDate] = useState(parseOcrDate(ocrData?.date));

  const [supplierCheck, setSupplierCheck] = useState<{
    matchType: "NONE" | "PHONE_MATCH" | "NAME_MATCH";
    matches: any[];
  } | null>(null);

  const [checkingSupplier, setCheckingSupplier] = useState(false);

  /* ===============================
     PROFIT RATE (EDITABLE + SAVE DB)
  ================================ */
  const [profitRate, setProfitRate] = useState<number>(0); // đang dùng
  const [tempProfitRate, setTempProfitRate] = useState<number>(0); // khi sửa
  const [editingProfitRate, setEditingProfitRate] = useState(false);

  // Load profitRate từ DB
  useEffect(() => {
    fetch(`${API_BASE}/system-config/profit-rate`)
      .then((r) => r.json())
      .then((d) => {
        const rate = Number(d.value) || 0;
        setProfitRate(rate);
        setTempProfitRate(rate);
      })
      .catch(() => {
        setProfitRate(0);
        setTempProfitRate(0);
      });
  }, []);

  useEffect(() => {
    if (!supplier && !supplierPhone) return;

    setCheckingSupplier(true);

    fetch(`${API_BASE}/suppliers/check-duplicate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: supplier || null,
        phone: supplierPhone || null,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSupplierCheck(data);
      })
      .catch(() => {
        setSupplierCheck(null);
      })
      .finally(() => {
        setCheckingSupplier(false);
      });
  }, [supplier, supplierPhone]);

  const applySupplier = (s: any) => {
    setSupplier(s.name || "");
    setSupplierPhone(s.phone || "");
    setSupplierAddress(s.address || "");

    // clear cảnh báo sau khi đã chọn
    setSupplierCheck(null);
  };

  // LƯU profitRate về DB
  const saveProfitRateToDB = async (): Promise<boolean> => {
    const value = Number(tempProfitRate);

    if (isNaN(value) || value < 0 || value > 100) {
      alert("Tỉ suất lợi nhuận phải nằm trong khoảng 0–100%");
      return false;
    }

    try {
      const res = await fetch(`${API_BASE}/system-config/profit-rate`, {
        method: "PATCH", // khớp backend của bạn
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Lưu tỉ suất lợi nhuận thất bại");
        return false;
      }

      return true;
    } catch (err) {
      alert("Không thể kết nối server");
      return false;
    }
  };

  /* ===============================
     ITEMS
  ================================ */
  const [items, setItems] = useState<ReviewItem[]>([]);

  // OCR → Review items
  useEffect(() => {
    if (!ocrData?.items) return;

    const mapped: ReviewItem[] = ocrData.items.map((it: any, idx: number) => {
      return {
        id: idx + 1,
        name: it.name ?? "",

        // ✅ LẤY TỪ PREPARE PO
        qty: Number(it.qty) || 1,
        unitPrice: Number(it.unitPrice) || 0,
        total: Number(it.lineTotal) || 0,

        productId: it.productId ?? null,
        sku: it.sku ?? null,
        previewSku: it.previewSku ?? null,
        status: it.exists ? "MATCH" : "NEW",

        sellingPrice: Number(it.sellingPrice) || 0,
        manualSellingPrice: false,
      };
    });

    setItems(mapped);
  }, [ocrData]);

  /* ===============================
     AUTO UPDATE SELL PRICE
  ================================ */
  useEffect(() => {
    setItems((prev) =>
      prev.map((it) =>
        it.manualSellingPrice
          ? it
          : {
              ...it,
              sellingPrice: roundUpToThousand(
                it.unitPrice * (1 + profitRate / 100)
              ),
            }
      )
    );
  }, [profitRate]);

  const isExactSupplierMatch = (
    ocr: { name?: string; phone?: string },
    db: { name?: string; phone?: string }
  ) => {
    const normalize = (v?: string) =>
      (v || "").trim().toLowerCase().replace(/\s+/g, " ");

    return (
      normalize(ocr.name) === normalize(db.name) &&
      ocr.phone &&
      db.phone &&
      normalize(ocr.phone) === normalize(db.phone)
    );
  };

  /* ===============================
     UPDATE ITEM
  ================================ */
  const updateItem = (id: number, field: keyof ReviewItem, value: any) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;

        const updated = { ...it, [field]: value };

        if (field === "sellingPrice") {
          updated.manualSellingPrice = true;
        }

        if (field === "qty" || field === "total") {
          const qty = Number(updated.qty) || 1;
          const total = Number(updated.total) || 0;
          updated.unitPrice = Math.round(total / qty);

          if (!updated.manualSellingPrice) {
            updated.sellingPrice = roundUpToThousand(
              updated.unitPrice * (1 + profitRate / 100)
            );
          }
        }

        return updated;
      })
    );
  };

  const addItem = () => {
    const nextId = Math.max(0, ...items.map((i) => i.id)) + 1;

    setItems((prev) => [
      ...prev,
      {
        id: nextId,
        name: "",
        qty: 1,
        unitPrice: 0,
        total: 0,

        productId: null,
        sku: null,
        previewSku: null,
        status: "NEW",

        sellingPrice: 0,
        manualSellingPrice: false,
      },
    ]);
  };

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalCost = items.reduce((sum, it) => sum + it.total, 0);

  /* ===============================
     SUBMIT PO
  ================================ */
  const handleCreatePO = async () => {
    const payload = {
      supplierName: supplier,
      supplierAddress,
      supplierPhone,
      billNumber,
      billDate,
      profitRate,
      items: items.map((it) => ({
        productId: it.productId ?? null,
        name: it.name,
        qty: it.qty,
        unitPrice: it.unitPrice,
        lineTotal: it.total,
        sellingPrice: it.sellingPrice,
      })),
    };

    const res = await fetch(`${API_BASE}/purchase-orders/from-ocr`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.message);
      return;
    }

    navigate("/purchase-orders/" + data.id);
  };

  if (!ocrData) {
    return (
      <div className="text-center p-6 text-gray-400">
        ❌ Không có dữ liệu OCR
      </div>
    );
  }

  const suggestedSuppliers =
    supplierCheck?.matches?.filter(
      (s) => !isExactSupplierMatch({ name: supplier, phone: supplierPhone }, s)
    ) || [];

  /* ===============================
     UI
  ================================ */
  return (
    <div className="space-y-6 max-w-6xl">
      <h2 className="text-2xl font-semibold">Duyệt Hóa Đơn & Tạo Đơn Nhập</h2>

      {/* IMAGE + SUPPLIER */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 bg-gray-800 p-4 rounded-xl">
        <div className="md:row-span-2">
          <div className="h-[220px] rounded-lg overflow-hidden border border-gray-700 bg-gray-900">
            {previewImage && (
              <img
                src={previewImage}
                alt="Hóa đơn"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-400">Nhà cung cấp</label>
            <input
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400">Địa chỉ</label>
            <input
              value={supplierAddress}
              onChange={(e) => setSupplierAddress(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400">Số điện thoại</label>
            <input
              value={supplierPhone}
              onChange={(e) => setSupplierPhone(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400">Số hóa đơn</label>
            <input
              value={billNumber}
              onChange={(e) => setBillNumber(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400">Ngày hóa đơn</label>
            <input
              type="date"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          {checkingSupplier && (
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs text-gray-400">
              Đang kiểm tra nhà cung cấp trong hệ thống...
            </div>
          )}
          {suggestedSuppliers.length > 0 && (
            <div className="bg-gray-900 border border-blue-700 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-semibold text-blue-400">
                Nhà cung cấp trong hệ thống
              </h4>

              {suggestedSuppliers.map((s: any) => (
                <div
                  key={s.id}
                  className="border border-gray-700 rounded p-3 bg-gray-800"
                >
                  <div className="text-sm font-medium text-white">{s.name}</div>

                  {s.address && (
                    <div className="text-xs text-green-400 mt-1">
                      Đ/c: {s.address}
                    </div>
                  )}

                  {s.phone && (
                    <div className="text-xs  mt-1 text-green-500">
                      Sđt: {s.phone}
                    </div>
                  )}

                  <button
                    onClick={() => applySupplier(s)}
                    className="mt-3 w-full text-xs px-3 py-2 rounded bg-blue-600 hover:bg-blue-500"
                  >
                    Sử dụng nhà cung cấp này
                  </button>
                </div>
              ))}

              <p className="text-[11px] text-gray-500">
                Gợi ý dựa trên dữ liệu nhà cung cấp đã tồn tại trong hệ thống.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* PROFIT RATE */}
      <div className="bg-gray-800 p-4 rounded-xl flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-300">Tỉ suất lợi nhuận (%)</span>

          <input
            type="number"
            value={editingProfitRate ? tempProfitRate : profitRate}
            disabled={!editingProfitRate}
            onChange={(e) => setTempProfitRate(Number(e.target.value))}
            className={`w-20 px-3 py-2 rounded text-right border
              ${
                editingProfitRate
                  ? "bg-gray-900 border-blue-500 text-white"
                  : "bg-gray-900 border-gray-700 text-gray-400 cursor-not-allowed"
              }`}
          />
        </div>

        {!editingProfitRate ? (
          <button
            onClick={() => setEditingProfitRate(true)}
            className="px-3 py-2 rounded bg-gray-700"
          >
            Thay đổi
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                const ok = await saveProfitRateToDB();
                if (!ok) return;

                setProfitRate(tempProfitRate);
                setEditingProfitRate(false);
              }}
              className="px-3 py-2 rounded bg-blue-600"
            >
              Xác nhận
            </button>
            <button
              type="button"
              onClick={() => {
                setTempProfitRate(profitRate);
                setEditingProfitRate(false);
              }}
              className="px-3 py-2 rounded bg-gray-700"
            >
              Hủy
            </button>
          </div>
        )}
      </div>

      {/* PRODUCT TABLE */}
      <div className="bg-gray-800 rounded-xl p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">Danh sách sản phẩm</h3>
          <button
            onClick={addItem}
            className="px-3 py-1 rounded bg-gray-700 text-xs"
          >
            + Thêm dòng
          </button>
        </div>

        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2">Tên SP</th>
              <th className="text-center">SKU</th>
              <th className="text-center">SL</th>
              <th className="text-right">Giá nhập</th>
              <th className="text-right">Giá bán</th>
              <th className="text-right">Thành tiền</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-gray-800">
                <td>
                  <input
                    value={it.name}
                    onChange={(e) => updateItem(it.id, "name", e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1"
                  />
                </td>

                <td className="text-center font-mono text-xs">
                  {it.sku ? (
                    <span className="text-gray-200">{it.sku}</span>
                  ) : it.previewSku ? (
                    <span className="text-yellow-400">{it.previewSku}</span>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                </td>

                <td className="text-center">
                  <input
                    type="number"
                    value={it.qty}
                    onChange={(e) =>
                      updateItem(it.id, "qty", Number(e.target.value))
                    }
                    className="w-16 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-center"
                  />
                </td>

                <td className="text-right text-gray-300">
                  {it.unitPrice.toLocaleString("vi-VN")}₫
                </td>

                <td className="text-right">
                  <input
                    type="number"
                    value={it.sellingPrice}
                    onChange={(e) =>
                      updateItem(it.id, "sellingPrice", Number(e.target.value))
                    }
                    className="w-24 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-right"
                  />
                </td>

                <td className="text-right">
                  <input
                    type="number"
                    value={it.total}
                    onChange={(e) =>
                      updateItem(it.id, "total", Number(e.target.value))
                    }
                    className="w-28 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-right"
                  />
                </td>

                <td className="text-right">
                  <button
                    onClick={() => removeItem(it.id)}
                    className="text-xs text-red-400"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between items-center mt-4">
          <span className="text-sm text-gray-300">
            Tổng dòng: {items.length}
          </span>
          <div className="text-right">
            <div className="text-xs text-gray-400">Tổng tiền</div>
            <div className="text-lg font-semibold">
              {totalCost.toLocaleString("vi-VN")}₫
            </div>
          </div>
        </div>
      </div>

      {/* ACTION */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => navigate("/upload-bill")}
          className="px-4 py-2 rounded bg-gray-700"
        >
          Quay lại
        </button>
        <button
          disabled={editingProfitRate}
          onClick={handleCreatePO}
          className={`px-4 py-2 rounded-md
            ${
              editingProfitRate
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500"
            }`}
        >
          Tạo Đơn Nhập
        </button>
      </div>
    </div>
  );
}
