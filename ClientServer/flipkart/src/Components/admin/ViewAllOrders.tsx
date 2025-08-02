import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import 'bootstrap/dist/css/bootstrap.min.css';

interface OrderItem {
  name: string;
  qty: number;
  image: string;
  price: number;
  size?: string;
  product: string;
}

interface Order {
  _id: string;
  orderItems: OrderItem[];
  buyer: string;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  orderStatus: string;
  createdAt: string;
}

const ViewAllOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
  try {
    const token = localStorage.getItem('authToken'); 
    const res = await axios.get("http://localhost:5000/api/admin/getAllOrders", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setOrders(res.data);
    setLoading(false);
  } catch (err) {
    console.error("Failed to fetch orders", err);
    setLoading(false);
  }
};

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <>
      <Navbar />
      <div className="container my-5 min-vh-100">
        <h2 className="mb-4 text-center">All Orders</h2>
        {loading ? (
          <p>Loading...</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="row">
            {orders.map((order) => (
              <div key={order._id} className="col-md-6 mb-4">
                <div className="card shadow-sm p-3">
                  <h5>Order ID: {order._id}</h5>
                  <p>Status: <strong>{order.orderStatus}</strong></p>
                  <p>Total: ₹{order.totalPrice}</p>
                  <p>Paid: {order.isPaid ? "✅ Yes" : "❌ No"}</p>
                  <p>Delivered: {order.isDelivered ? "✅ Yes" : "❌ No"}</p>
                  <small className="text-muted">Placed on: {new Date(order.createdAt).toLocaleDateString()}</small>
                  <hr />
                  <div>
                    <h6>Items:</h6>
                    <ul className="list-group">
                      {order.orderItems.map((item, index) => (
                        <li key={index} className="list-group-item">
                          {item.name} - {item.qty} x ₹{item.price} = ₹{item.qty * item.price}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default ViewAllOrders;
