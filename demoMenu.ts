import type { Category, MenuItem } from "../lib/types";
export const demoCategories: Category[] = [
  { id: "burgers", name: "Burgers", sort_order: 1 }, { id: "pizza", name: "Pizza", sort_order: 2 },
  { id: "momos", name: "Momos", sort_order: 3 }, { id: "snacks", name: "Snacks", sort_order: 4 },
  { id: "drinks", name: "Drinks", sort_order: 5 }, { id: "desserts", name: "Desserts", sort_order: 6 }
];
export const demoMenu: MenuItem[] = [
  { id:"m1", category_id:"burgers", name:"Classic Smash Burger", description:"Crispy-edged patty, house sauce, lettuce and pickles.", price_paise:18900, image_url:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900", is_veg:false, is_available:true },
  { id:"m2", category_id:"burgers", name:"Paneer Tikka Burger", description:"Tandoori paneer, mint mayo and crunchy slaw.", price_paise:15900, image_url:"https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=900", is_veg:true, is_available:true },
  { id:"m3", category_id:"pizza", name:"Farmhouse Pizza", description:"Loaded with peppers, onion, mushrooms and mozzarella.", price_paise:27900, image_url:"https://images.unsplash.com/photo-1579751626657-72bc17010498?w=900", is_veg:true, is_available:true },
  { id:"m4", category_id:"momos", name:"Steamed Chicken Momos", description:"Six juicy momos with spicy house chutney.", price_paise:13900, image_url:"https://images.unsplash.com/photo-1563245372-f21724e3856d?w=900", is_veg:false, is_available:true },
  { id:"m5", category_id:"snacks", name:"Loaded Masala Fries", description:"Golden fries, masala dust and creamy dip.", price_paise:11900, image_url:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900", is_veg:true, is_available:true },
  { id:"m6", category_id:"drinks", name:"Cold Coffee", description:"Chilled, creamy coffee finished with cocoa.", price_paise:9900, image_url:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=900", is_veg:true, is_available:true },
  { id:"m7", category_id:"desserts", name:"Chocolate Brownie", description:"Warm chocolate brownie. A little scoop of joy.", price_paise:12900, image_url:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900", is_veg:true, is_available:true }
];