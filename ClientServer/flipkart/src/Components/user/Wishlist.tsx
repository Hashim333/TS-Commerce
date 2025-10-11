import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { FaTrashAlt } from "react-icons/fa";

interface WishlistItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
  } | null;
  addedAt: string;
}

export const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users/getWishlist", {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        });

        const wishlist: WishlistItem[] = res.data.wishlist || [];

        // ✅ filter out invalid/null wishlist entries
        const cleaned = wishlist.filter(
          (item) => item && item.product && item.product._id
        );

        const sorted = cleaned.sort(
          (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
        );

        setItems(sorted);
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };
    fetchWishlist();
  }, []);

  const removeItem = async (productId: string) => {
    if (!window.confirm("Are you sure you want to remove this item from wishlist?")) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/users/removeFromWishlist/${productId}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        }
      );
      setItems((prev) => prev.filter((item) => item?.product?._id !== productId));
    } catch (err) {
      console.error("Error removing from wishlist:", err);
      alert("Failed to remove item.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <div className="container my-4 flex-grow-1">
        <h4 className="fw-bold mb-4 border-bottom pb-2">My Wishlist ❤️</h4>

        {items.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-muted">Your wishlist is empty 😞</h5>
            <p className="text-secondary">Add items you love to view them here.</p>
          </div>
        ) : (
          <div className="row g-3 justify-content-center">
            {items.map(
              (item) =>
                item?.product && (
                  <div
                    key={item._id}
                    className="col-6 col-sm-6 col-md-4 col-lg-3 d-flex justify-content-center"
                  >
                    <div className="card wishlist-card shadow-sm border-0 position-relative">
                      {/* Full Image Link */}
                      <Link
                        to={`/product/${item.product._id}`}
                        className="text-decoration-none"
                      >
                        <div className="wishlist-img-wrapper">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="wishlist-img"
                          />
                        </div>

                        {/* Overlay details */}
                        <div className="wishlist-overlay text-center">
                          <h6 className="fw-bold text-truncate text-white">
                            {item.product.name}
                          </h6>
                          <p className="fw-bold text-success bg-dark px-2 rounded-pill d-inline-block">
                            ₹{item.product.price}
                          </p>
                        </div>
                      </Link>

                      {/* Remove Button */}
                      <button
                        className="btn btn-light border-0 position-absolute top-0 end-0 m-2 rounded-circle shadow-sm"
                        style={{ fontSize: "1.2rem" }}
                        onClick={() => removeItem(item.product!._id)}
                      >
                        <FaTrashAlt className="text-danger" />
                      </button>
                    </div>
                  </div>
                )
            )}
          </div>
        )}
      </div>

      <Footer />

      <style>
        {`
          /* Card base */
          .wishlist-card {
            width: 100%;
            max-width: 300px;
            border-radius: 12px;
            overflow: hidden;
            cursor: pointer;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }

          .wishlist-card:hover {
            transform: scale(1.03);
            box-shadow: 0 8px 20px rgba(0,0,0,0.15);
          }

          /* Image wrapper full size */
          .wishlist-img-wrapper {
            position: relative;
            width: 100%;
            height: 260px; /* fixed height */
            overflow: hidden;
          }

          .wishlist-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.4s ease;
          }

          .wishlist-card:hover .wishlist-img {
            transform: scale(1.08);
          }

          /* Overlay for text */
          .wishlist-overlay {
            position: absolute;
            bottom: 10px;
            left: 0;
            right: 0;
            padding: 10px;
            background: rgba(0,0,0,0.4);
            border-radius: 0 0 12px 12px;
          }

          .wishlist-overlay h6 {
            margin: 0;
            font-size: 0.95rem;
          }

          .wishlist-overlay p {
            margin: 4px 0 0;
            font-size: 0.9rem;
          }

          /* Button hover effect */
          .btn:hover {
            transform: scale(1.1);
          }
        `}
      </style>
    </div>
  );
};
