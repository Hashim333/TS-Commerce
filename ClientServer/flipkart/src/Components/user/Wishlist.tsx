import axios from "axios";
import { useEffect, useState } from "react";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";

interface WishlistItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
  };
  addedAt: string;
}

export const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
  const fetchWishlist = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/getWishlist', {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      
      const wishlist: WishlistItem[] = res.data.wishlist || [];
            console.log("hhhhh",res.data.wishlist.product);


      const sorted = wishlist.sort((a, b) =>
        new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
      );

      setItems(sorted);
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    }
  };
  fetchWishlist();
}, []);

const removeItem = async (productId: string) => {
  if (!window.confirm('Are you sure you want to remove this item from wishlist?')) return;

  try {
    await axios.delete(`http://localhost:5000/api/users/removeFromWishlist/${productId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
    });
    setItems(prev => prev.filter(item => item.product._id !== productId));
    alert('Item removed from wishlist');
  } catch (err) {
    console.error('Error removing from wishlist:', err);
    alert('Failed to remove item.');
  }
};

  // const removeItem = (id: string) => {
  //   setItems(prev => prev.filter(item => item._id !== id));
  // };

  return (
    <>
      <Navbar />
      <div className="container my-4">
        <h2>My Wishlist</h2>
        {items.length === 0 ? (
          <p>No items in wishlist.</p>
        ) : (
          <div className="row">
            {items.map(item => (
              <div key={item._id} className="col-md-4 mb-3">
                <div className="card h-100">
                  <img src={item.product.image} className="card-img-top" alt={item.product.name} style={{ height: '200px', objectFit: 'cover' }} />
                  <div className="card-body">
                    <h5 className="card-title">{item.product.name}</h5>
                    <p className="card-text text-success">₹{item.product.price}</p>
                    <p className="text-muted">Added on: {new Date(item.addedAt).toLocaleDateString()}</p>
                    <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.product._id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer/>
    </>
  );
};
