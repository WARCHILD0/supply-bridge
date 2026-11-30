export interface Organization {
  id: number;
  name: string;
  role: "facility" | "supplier";
  verified: number;
  location: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
}
export interface Product {
  id: number;
  name: string;
  category: "Medicine" | "Supply";
  unit: string;
  code: string;
  storage: string;
}
export interface Stock {
  id: number;
  organization_id: number;
  product_id: number;
  batch: string;
  quantity: number;
  reserved: number;
  expiry: string | null;
  unit_price: number;
  label_code: string;
  product_name: string;
  category: Product["category"];
  unit: string;
  product_code: string;
  storage: string;
  organization_name: string;
  organization_location: string;
  organization_address: string;
  organization_latitude: number | null;
  organization_longitude: number | null;
  organization_verified: number;
}
export interface Need {
  id: number;
  organization_id: number;
  product_id: number;
  quantity: number;
  fulfilled: number;
  status: "open" | "fulfilled";
  needed_by: string;
  product_name: string;
  category: Product["category"];
  unit: string;
  organization_name: string;
  available_need: number;
}
export interface Transfer {
  id: number;
  request_id: number;
  inventory_id: number;
  quantity: number;
  unit_price: number;
  status: "offered" | "dispatched" | "received";
  label_code: string;
  requester_id: number;
  receiver_name: string;
  sender_id: number;
  sender_name: string;
  batch: string;
  expiry: string | null;
  product_name: string;
  unit: string;
  created_at: string;
}
export interface SupplierOrder {
  id: number;
  request_id: number;
  supplier_id: number;
  quantity: number;
  unit_price: number;
  status: "placed" | "dispatched" | "received";
  label_code: string;
  requester_id: number;
  buyer_name: string;
  supplier_name: string;
  product_name: string;
  unit: string;
  created_at: string;
}
export interface Activity {
  id: number;
  kind: string;
  reference_id: number;
  detail: string;
  created_at: string;
}

export interface Referral {
  id: number;
  request_id: number;
  inventory_id: number;
  requester_id: number;
  holder_id: number;
  status: "requested";
  created_at: string;
  product_name: string;
  unit: string;
  requester_name: string;
  holder_name: string;
  batch: string;
  quantity: number;
  reserved: number;
}

export interface EscrowPayment {
  id: number;
  transfer_id: number;
  payer_id: number;
  payee_id: number;
  amount: number;
  status: "awaiting_funding" | "funded" | "released";
  funded_at: string | null;
  released_at: string | null;
  created_at: string;
  label_code: string;
  payer_name: string;
  payee_name: string;
}
export interface NetworkState {
  organizations: Organization[];
  products: Product[];
  inventory: Stock[];
  requests: Need[];
  transfers: Transfer[];
  orders: SupplierOrder[];
  referrals: Referral[];
  escrows: EscrowPayment[];
  events: Activity[];
  data_label: string;
}
