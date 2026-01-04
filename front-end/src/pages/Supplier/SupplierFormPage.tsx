import { useParams } from "react-router-dom";
import { useState } from "react";

export default function SupplierFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [name, setName] = useState(isEdit ? "Công ty A" : "");
  const [email, setEmail] = useState(isEdit ? "a@supplier.com" : "");
  const [phone, setPhone] = useState(isEdit ? "0901 234 567" : "");
  const [address, setAddress] = useState("Q.1, TP.HCM");
  const [taxCode, setTaxCode] = useState("0123456789");
  const [note, setNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: call API
    alert(`${isEdit ? "Cập nhật" : "Tạo"} nhà cung cấp (mock)`);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-semibold mb-4">
        {isEdit ? "Sửa nhà cung cấp" : "Thêm nhà cung cấp"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 rounded-xl p-5 space-y-4 text-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Tên nhà cung cấp</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Điện thoại</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Mã số thuế</label>
            <input
              value={taxCode}
              onChange={(e) => setTaxCode(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-gray-400">Địa chỉ</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-gray-400">Ghi chú</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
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
            {isEdit ? "Lưu thay đổi" : "Tạo nhà cung cấp"}
          </button>
        </div>
      </form>
    </div>
  );
}
