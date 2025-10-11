// src/Components/user/Context.ts
import { createContext } from 'react';

export interface Product {
  _id: string;
  product:string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
  category: { _id: string; name: string } | string | '__new__'; 
  description: string;
  sizes: string[];
  colors: { name: string; quantity: number }[];
}

export interface CartItem {
  _id: string;
  size:string;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
  };
  quantity: number;
}
export interface SavedAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: number;
}
export interface User {
  _id: string;
  username: string;
  email: string;
  role: "user" | "seller" | "admin";
  isBanned: boolean;
  isSellerRequestPending: boolean;
  status: "approved" | "pending" | "rejected";
  savedAddresses: SavedAddress[]; 
  
}
export interface ContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  fetchProducts: () => Promise<void>;
  items :CartItem[];
  user:User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setItems:React.Dispatch<React.SetStateAction<CartItem[]>>
  fetchCart: () => Promise<void>;
   wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  fetchWishlist: () => Promise<void>;
}

export const myContext = createContext<ContextType | null>(null);
