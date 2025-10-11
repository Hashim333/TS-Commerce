import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../commonForAll/Navbar";
import Footer from "./Footer";

interface OrderItem {
  _id: string;
  product: string;
  name: string;
  image: string;
  price: number;
  qty: number;
}

interface Order {
  _id: string;
  itemsPrice: number;
  isDelivered: boolean;
  isPaid: boolean;
  createdAt: string;
  orderItems: OrderItem[];
}

const ProfileOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get("http://localhost:5000/api/users/orders/myorders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data || []);
        console.log("Orders response:", res.data);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setOrders([]);
      }
    };
    fetchOrders();
  }, []);

  if (!orders || orders.length === 0) return <p>No orders found.</p>;

  return (
    <>
      <Navbar />
      <h2 className="text-center mb-4 fw-bold">My Orders</h2>
      {orders.map((order, idx) => (
        <div key={order._id} className="card mb-3 shadow-sm p-3">
          <h5>Order #{idx + 1}</h5>
          <p>
            <strong>Date:</strong>{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`badge ${
                order.isDelivered ? "bg-success" : "bg-warning text-dark"
              }`}
            >
              {order.isDelivered ? "Delivered" : "Processing"}
            </span>
          </p>
          <p>
            <strong>Payment:</strong>{" "}
            <span
              className={`badge ${
                order.isPaid ? "bg-success" : "bg-danger"
              }`}
            >
              {order.isPaid ? "Paid" : "Not Paid"}
            </span>
          </p>
          <p>
            <strong>Total Price:</strong> ${order.itemsPrice.toFixed(2)}
          </p>

          <h6>Items:</h6>
          <ul>
            {order.orderItems?.length ? (
              order.orderItems.map((item) => (
                <li key={item._id} className="d-flex align-items-center mb-2">
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: "50px", height: "50px", objectFit: "cover", marginRight: "10px" }}
                  />
                  {item.name} × {item.qty} — ${item.price}
                </li>
              ))
            ) : (
              <li>No items found for this order.</li>
            )}
          </ul>
        </div>
      ))}
      <Footer />
    </>
  );
};

export default ProfileOrders;
