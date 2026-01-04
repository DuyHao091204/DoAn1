import { useParams } from "react-router-dom";
import { useState } from "react";

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [sku, setSku] = useState(isEdit ? "SP001" : "");
  const [name, setName] = useState(isEdit ? "Sữa tươi 1L" : "");
  const [category, setCategory] = useState("Đồ uống");
  const [unit, setUnit] = useState("hộp");
  const [costPrice, setCostPrice] = useState(30000);
  const [sellingPrice, setSellingPrice] = useState(35000);
  const [supplier, setSupplier] = useState("Công ty A");
  const [description, setDescription] = useState("");
  const [trackRfid, setTrackRfid] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: call API
    alert(`${isEdit ? "Cập nhật" : "Tạo"} sản phẩm thành công (mock)`);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-semibold mb-4">
        {isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 rounded-xl p-5 space-y-4 text-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-gray-400">SKU</label>
            <input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Tên sản phẩm</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Danh mục</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Đơn vị tính</label>
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Giá nhập</label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Giá bán</label>
            <input
              type="number"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Nhà cung cấp</label>
            <input
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1 flex items-center gap-2 pt-5">
            <input
              id="rfid"
              type="checkbox"
              checked={trackRfid}
              onChange={(e) => setTrackRfid(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="rfid" className="text-xs text-gray-300">
              Quản lý tồn kho bằng RFID
            </label>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-gray-400">Mô tả</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-4 py-2 rounded-md bg-gray-700 text-sm"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-blue-600 text-sm font-medium"
          >
            {isEdit ? "Lưu thay đổi" : "Tạo sản phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}
