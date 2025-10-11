import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { FaPlus, FaMinus, FaTrash } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { myContext } from "./Context";
import { useNavigate, Link } from "react-router-dom";

interface CartItem {
  _id: string;
  size: string;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
  };
  quantity: number;
}

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const context = useContext(myContext);
  const items = context?.items || [];
  const fetchCart = context?.fetchCart || (() => {});

  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<CartItem[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = () => {
    const newValue = !selectAll;
    setSelectAll(newValue);
    setSelectedItems(newValue ? items : []);
  };

  const handleCheckboxChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    item: CartItem
  ) => {
    if (e.target.checked) {
      if (!selectedItems.some((i) => i._id === item._id)) {
        const newSelected = [...selectedItems, item];
        setSelectedItems(newSelected);
      }
    } else {
      const newSelected = selectedItems.filter((i) => i._id !== item._id);
      setSelectedItems(newSelected);
    }
  };

  const handleBuy = () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one item to continue.");
      return;
    }

    const formattedItems = selectedItems.map((item) => ({
      _id: item.product._id,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      size: item.size,
      quantity: item.quantity,
    }));

    const userData = JSON.parse(localStorage.getItem("user") || "{}");

    navigate("/OrderProcess", {
      state: {
        items: formattedItems,
        user: userData,
      },
    });
  };

  const updateQuantity = async (itemId: string, delta: number) => {
    setLoading(true);
    try {
      const itemToUpdate = items.find((item) => item._id === itemId);
      if (!itemToUpdate) return;

      const newQty = Math.max(1, itemToUpdate.quantity + delta);
      const maxQty = itemToUpdate.product?.quantity || 10;

      if (newQty > maxQty) {
        alert(`Only ${maxQty} items available in stock.`);
        return;
      }

      await axios.put(
        `http://localhost:5000/api/users/updateCartItem/${itemId}`,
        { quantity: newQty },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
          },
        }
      );
      fetchCart();
    } catch (err) {
      console.error("Failed to update quantity", err);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    const confirmDelete = window.confirm("Remove this item from the cart?");
    if (!confirmDelete) return;

    setLoading(true);
    try {
      await axios.delete(
        `http://localhost:5000/api/users/cart/remove/${itemId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
          },
        }
      );
      alert("Item removed");
      fetchCart();
    } catch (err) {
      console.error("Failed to remove item", err);
    } finally {
      setLoading(false);
    }
  };

  const getItemTotal = (item: CartItem) =>
    item.product.price * item.quantity;

  useEffect(() => {
    fetchCart();
    setLoading(false);
  }, [fetchCart]);

  useEffect(() => {
    // auto update selectAll if all items are selected
    if (items.length > 0 && selectedItems.length === items.length) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }

    // update total only for selected items
    const sum = selectedItems.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    );
    setTotal(sum);
  }, [items, selectedItems]);

  if (loading) return <p className="text-center my-5">Loading cart items…</p>;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <div className="container my-4 flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold">My Cart</h4>
          {items.length > 0 && (
            <button
              className={`btn ${selectAll ? "btn-warning" : "btn-outline-primary"}`}
              onClick={handleSelectAll}
            >
              {selectAll ? "Deselect All" : "Select All"}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-muted">Your cart is empty 🛒</h5>
            <p className="text-secondary">
              Add items to your cart to purchase them later.
            </p>
          </div>
        ) : (
          <div className="list-group">
            {items.map((item) => {
              const isSelected = selectedItems.some((i) => i._id === item._id);
              return (
                <div
                  key={item._id}
                  className={`list-group-item d-flex align-items-center shadow-sm mb-2 rounded ${
                    isSelected ? "selected-item" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="form-check-input me-3"
                    style={{ width: "18px", height: "18px" }}
                    checked={isSelected}
                    onChange={(e) => handleCheckboxChange(e, item)}
                  />

                  <Link to={`/product/${item.product._id}`}>
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      style={{ width: "70px", height: "70px", objectFit: "cover" }}
                      className="rounded me-3 border"
                    />
                  </Link>

                  <div className="flex-grow-1">
                    <h6 className="mb-1 fw-bold">{item.product.name}</h6>
                    <small className="text-muted">Size: {item.size}</small>
                    <p className="mb-0 text-success fw-semibold">
                      ₹{getItemTotal(item)}
                    </p>
                  </div>

                  <div className="d-flex align-items-center">
                    <button
                      className="btn btn-outline-secondary btn-sm me-2"
                      onClick={() => updateQuantity(item._id, -1)}
                    >
                      <FaMinus />
                    </button>
                    <span className="fw-bold">{item.quantity}</span>
                    <button
                      className="btn btn-outline-secondary btn-sm ms-2"
                      onClick={() => updateQuantity(item._id, 1)}
                    >
                      <FaPlus />
                    </button>
                  </div>

                  <button
                    className="btn btn-outline-danger btn-sm ms-3"
                    onClick={() => removeItem(item._id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Summary (sticks at bottom) */}
      <div className="bg-light border-top p-3">
        {items.length > 0 ? (
          <div className="d-flex justify-content-between align-items-center container">
            <h5 className="fw-bold mb-0">Total: ₹{total}</h5>
            <button className="btn btn-success btn-lg" onClick={handleBuy}>
              Buy Selected Items
            </button>
          </div>
        ) : (
          <div className="text-center text-muted">No items to checkout</div>
        )}
      </div>

      <Footer />

      <style>
        {`
          .selected-item {
            background-color: #e6f2ff !important; /* light blue highlight */
            border-left: 4px solid #0d6efd; /* bootstrap primary blue */
          }
          .list-group-item {
            transition: all 0.2s ease-in-out;
          }
          .list-group-item:hover {
            transform: scale(1.01);
          }
        `}
      </style>
    </div>
  );
};
