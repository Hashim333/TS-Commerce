import React, { useEffect, useState } from 'react';
import logo from './logo.svg';
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ContextType,myContext,CartItem, User   } from './Components/user/Context';
import Home from './Components/user/Home';
import ProductCard from './Components/user/ProductCard';
import SellerDashboard from './Components/seller/SellerDashboard';
import Register from './Components/user/Register';
import Login from './Components/user/Login';
import SellerRequest from './Components/user/SellerRequest';
import { WishlistPage } from './Components/user/Wishlist';
import { CartPage } from './Components/user/Cart';
import AdminDashboard from './Components/admin/AdminDashboard';
import AdminProductManager from './Components/admin/AdminProductManager';
import ApproveSeller from './Components/admin/ApproveSeller';
import ManageUsers from './Components/admin/ManageUsers';
import ViewAllOrders from './Components/admin/ViewAllOrders';
import axios from 'axios';
import ImageCarousel from './Components/commonForAll/ImageCarousel';
import OrderProcess from './Components/user/OrderProcess';
import OrderDetails from './Components/user/OrderDetails';
import ManageOrders from './Components/seller/ManageOrders';
import Profile from './Components/commonForAll/Profile';
import ProfileInfo from './Components/commonForAll/ProfileInfo';
import ProfileOrders from './Components/commonForAll/ProfileOrders';
import ProfileContact from './Components/commonForAll/ProfileContact';
import MyProducts from './Components/seller/MyProduct';
import { Checkout } from './Components/user/Checkout';
import ContactUs from './Components/commonForAll/ContactUs';
import AdminMessages from './Components/admin/AdminMessages';
type Product = {
  _id: string;
  product:string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
 category: { _id: string; name: string } | string | '__new__';   description: string;
  sizes: string[];
  colors: { name: string; quantity: number }[];
};
const sampleImages = [
  "https://img.freepik.com/free-psd/gradient-fashion-youtube-cover-template_23-2150014572.jpg?semt=ais_hybrid&w=740",
  "https://via.placeholder.com/800x400?text=Slide+2",
  "https://via.placeholder.com/800x400?text=Slide+3",
  "https://via.placeholder.com/800x400?text=Slide+4",
  "https://via.placeholder.com/800x400?text=Slide+5"
];
function App() {
    const [products, setProducts] = useState<Product[]>([]);
     const [user, setUser] = useState<User | null>(null);
     const [wishlist, setWishlist] = useState<string[]>([]);
   const fetchUser = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/profile', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`
        }
      });
      setUser(res.data);
      // console.log("sdfasdf",res.data);
      
    } catch (error) {
      console.error('Fetch user error', error);
    }
  };
 const fetchProducts = async ():Promise<void> => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get("http://localhost:5000/api/seller/getSellerProducts", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };
      const [items, setItems] = useState<CartItem[]>([]);
    
    const fetchCart = async () => {
          try {
            const res = await axios.get('http://localhost:5000/api/users/getCart', {
              headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
            });
            console.log(localStorage.getItem('authToken'));
            
            setItems(res.data.cart);
          } catch (err) {
            console.error(err);
          }
        };
        useEffect(() => {
  fetchCart();
}, []);
 // ---------------- FETCH WISHLIST ----------------
  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get<{ wishlist: Product[] }>(
        'http://localhost:5000/api/users/getWishlist',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setWishlist(res.data.wishlist.map((item) => item.product));
      console.log("Wishlist Product IDs:", res.data.wishlist.map(item => item.product));
    } catch (err) {
      console.error('Fetch wishlist error', err);
    }
  };

 // ---------------- USE EFFECTS ----------------
  useEffect(() => {
    fetchUser();
    fetchCart();
    fetchWishlist();
    fetchProducts();
  }, []);
useEffect(() => {
  const saved = localStorage.getItem("userProfile");
  if (saved) {
    const parsed = JSON.parse(saved);
    setUser(parsed);
  }
}, []);

   const values: ContextType = { fetchProducts,user,setUser,wishlist,setWishlist, fetchWishlist, fetchCart, items,setItems, products, setProducts }; 
  return (
    <div className="App">
      <myContext.Provider value={values}>
      <BrowserRouter>
              
                <Routes>
                  <Route path="/adminDashboard" element={<AdminDashboard/>} />
                  <Route path="/admin/products" element={<AdminProductManager/>} />
                  <Route path="/sellerApprove" element={<ApproveSeller/>} />
                  <Route path="/manageUser" element={<ManageUsers/>} />
                  <Route path="/viewOrders" element={<ViewAllOrders/>} />
                  <Route path="/admin/messages" element={<AdminMessages />} />




                  <Route path="/register" element={<Register />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/sellerRequest" element={<SellerRequest />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/OrderProcess" element={<OrderProcess />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/contactus" element={<ContactUs />} />
                  <Route path="/order-details" element={<OrderDetails />} />


                  <Route path="/carosal" element={<ImageCarousel images={sampleImages} />} />






                  <Route path="/" element={<Home/>} />
                  <Route path="/product/:id" element={<ProductCard />} />
                  <Route path="/manageorders" element={<ManageOrders />} />

                  
                  <Route path="/sellerDashboard" element={<SellerDashboard />} />


                {/* 🔑 Profile routes */}
                <Route path="/userProfile" element={<Profile />} />
                <Route path="/sellerProfile" element={<Profile />} />
                <Route path="/adminProfile" element={<Profile />} />
             <Route path="/info" element={<ProfileInfo />} />
  <Route path="/orders" element={<ProfileOrders />} />
  <Route path="/contact" element={<ProfileContact />} />
  {/* seller/admin specific */}
  <Route path="my-products" element={<MyProducts />} />
  {/* <Route path="manage-users" element={<AdminUsers />} /> */}
                  {/* <Route path="/sellerDashboard" element={<SellerDashboard />} /> */}
                </Routes>
             
            </BrowserRouter>
             </myContext.Provider>
    </div>
  );
}

export default App;
