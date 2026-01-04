import { apiGet, apiPost } from "./http";
export function getPOList() {
  return apiGet("/purchase-orders");
}

export function getPODetail(id: number) {
  return apiGet(`/purchase-orders/${id}`);
}

export function createPO(data: any) {
  return apiPost("/purchase-orders", data);
}
