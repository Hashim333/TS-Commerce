import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import "bootstrap/dist/css/bootstrap.min.css";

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

  const handleCancelOrder = async (orderId: string) => {
    try {
      await axios.put(
        `http://localhost:5000/api/admin/cancelOrder/${orderId}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` } }
      );
      fetchOrders();
    } catch (err) {
      console.error("Failed to cancel order", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get("http://localhost:5000/api/admin/getAllOrders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrders(res.data);
      console.log("hhh",res.data);
      
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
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
        <h2 className="mb-4 text-center fw-bold text-primary">📦 All Orders</h2>

        {loading ? (
          <div className="d-flex justify-content-center align-items-center">
            <div className="spinner-border text-primary" role="status"></div>
            <span className="ms-2">Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <p className="text-center text-muted">No orders found.</p>
        ) : (
          <div className="row">
            {orders.map((order) => (
              <div key={order._id} className="col-md-6 col-lg-4 mb-4">
                <div className="card shadow-sm border-0 rounded-3 h-100">
                  <div className="card-body">
                    <h6 className="fw-bold text-secondary">
                      Order ID: <span className="text-dark">{order._id}</span>
                    </h6>
                    <p>
                      <span className="fw-bold">Status: </span>
                      <span
                        className={`badge ${
                          order.orderStatus === "Delivered"
                            ? "bg-success"
                            : order.orderStatus === "Pending"
                            ? "bg-warning text-dark"
                            : "bg-secondary"
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </p>
                    <p>
                      <span className="fw-bold">Total:</span> ₹{order.totalPrice}
                    </p>
                    <p>
                      <span className="fw-bold">Paid:</span>{" "}
                      <span
                        className={`badge ${order.isPaid ? "bg-success" : "bg-danger"}`}
                      >
                        {order.isPaid ? "Yes" : "No"}
                      </span>
                    </p>
                    <p>
                      <span className="fw-bold">Delivered:</span>{" "}
                      <span
                        className={`badge ${
                          order.isDelivered ? "bg-success" : "bg-danger"
                        }`}
                      >
                        {order.isDelivered ? "Yes" : "No"}
                      </span>
                    </p>
                    <small className="text-muted">
                      Placed on: {new Date(order.createdAt).toLocaleDateString()}
                    </small>
                    <hr />
                    <h6 className="fw-bold">Items:</h6>
                    <ul className="list-group list-group-flush">
                      {order.orderItems.map((item, index) => (
                        <li
                          key={index}
                          className="list-group-item d-flex justify-content-between align-items-center"
                        >
                          <div className="d-flex align-items-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{
                                width: "40px",
                                height: "40px",
                                objectFit: "cover",
                              }}
                              className="rounded me-2"
                            />
                            <div>
                              <strong>{item.name}</strong>{" "}
                              {item.size && <span>({item.size})</span>}
                              <br />
                              <small className="text-muted">
                                {item.qty} × ₹{item.price}
                              </small>
                            </div>
                          </div>
                          <span className="fw-bold">₹{item.qty * item.price}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="card-footer bg-light text-center">
                  <div className="card-footer bg-light text-center">
  <button
    className={`btn btn-sm ${
      order.orderStatus === "Cancelled"
        ? "btn-secondary"
        : "btn-outline-danger"
    }`}
    onClick={() => handleCancelOrder(order._id)}
    disabled={order.orderStatus === "Cancelled"}
  >
    {order.orderStatus === "Cancelled" ? "Cancelled" : "Cancel Order"}
  </button>
</div>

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
