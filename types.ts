export type Category = { id: string; name: string; sort_order: number };
export type MenuItem = {
  id: string; category_id: string; name: string; description: string | null;
  price_paise: number; image_url: string | null; is_veg: boolean; is_available: boolean;
};
export type CartLine = { item: MenuItem; quantity: number };
export type OrderStatus = "received" | "accepted" | "preparing" | "ready" | "served" | "completed" | "cancelled";
export const rupees = (paise: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(paise / 100);
