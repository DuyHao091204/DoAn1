import { useState } from "react";
import SaleOrderList from "./SaleOrderList";
import CreateSaleOrder from "./CreateSaleOrder";

export default function SalePage() {
  const [tab, setTab] = useState<"list" | "create">("create");

  return (
    <div className="space-y-6 p-5">
      <h2 className="text-2xl font-semibold">Bán hàng</h2>

      <div className="flex gap-3">
        <button
          onClick={() => setTab("list")}
          className={`px-4 py-2 rounded ${
            tab === "list" ? "bg-blue-600" : "bg-gray-700"
          }`}
        >
          Danh sách đơn bán
        </button>

        <button
          onClick={() => setTab("create")}
          className={`px-4 py-2 rounded ${
            tab === "create" ? "bg-blue-600" : "bg-gray-700"
          }`}
        >
          Tạo đơn bán
        </button>
      </div>

      {tab === "list" ? <SaleOrderList /> : <CreateSaleOrder />}
    </div>
  );
}
