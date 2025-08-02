import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import axios from "axios";

const OrderDetails: React.FC = () => {
  const location = useLocation();
  const [orders, setOrders] = useState<any[]>(location.state?.orders || []);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const response = await axios.get("http://localhost:5000/api/users/orders/myorders", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(response.data);
    } catch (err: any) {
      console.error("Failed to fetch orders:", err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <div className="container my-5 flex-grow-1">
          <h2>Order Details</h2>
          {loading ? (
            <p>Loading your orders...</p>
          ) : orders.length === 0 ? (
            <p>No orders to display.</p>
          ) : (
            orders.map((order: any) => (
              <div key={order._id} className="card p-3 mb-3">
                <p>
                  <strong>Order ID:</strong> {order._id}
                </p>
                <p>
                  <strong>Total Price:</strong> ₹{order.totalPrice}
                </p>
                <div className="mt-3">
  <strong>Status:</strong> {order.orderStatus}

  <div className="progress mt-2" style={{ height: "20px" }}>
    <div
      className="progress-bar"
      role="progressbar"
      style={{
        width:
          order.orderStatus === "Pending"
            ? "25%"
            : order.orderStatus === "Shipped"
            ? "50%"
            : order.orderStatus === "Out for Delivery"
            ? "75%"
            : "100%",
      }}
    >
      {order.orderStatus}
    </div>
  </div>
</div>


             <div>
  <strong>To:</strong>
  {order?.shippingAddress ? (
    <div>
      {order.shippingAddress.addressLine1} <br />
      {order.shippingAddress.addressLine2 && (
        <>
          {order.shippingAddress.addressLine2} <br />
        </>
      )}
      {order.shippingAddress.city} <br />
      {order.shippingAddress.state} <br />
      {order.shippingAddress.postalCode} <br />
      {order.shippingAddress.country} <br />
      Phone: {order.shippingAddress.phone || "NA"}
    </div>
  ) : (
    <span>No Address</span>
  )}
</div>



                <p>
  <strong>Items:</strong>
</p>
{order.orderItems.map((item: any, idx: number) => (
  <div key={idx} className="d-flex align-items-center mb-2">
    <img
      src={item.image}
      alt={item.name}
      style={{ width: "80px", height: "80px", objectFit: "cover", marginRight: "10px", borderRadius: "8px" }}
    />
    <div>
      <p className="mb-1">
        <strong>{item.name}</strong>
      </p>
      <p className="mb-1">
        {item.qty} x ₹{item.price}
      </p>
    </div>
  </div>
))}

              </div>
            ))
          )}
        </div>

        <Footer />
      </div>
    </>
  );
};

export default OrderDetails;
