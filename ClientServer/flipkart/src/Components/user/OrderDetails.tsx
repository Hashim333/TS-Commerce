// import { useEffect, useState } from "react";
// import { useLocation } from "react-router-dom";
// import Navbar from "../commonForAll/Navbar";
// import Footer from "../commonForAll/Footer";
// import axios from "axios";

// const OrderDetails: React.FC = () => {
//   const location = useLocation();
//   const [orders, setOrders] = useState<any[]>(location.state?.orders || []);
//   const [loading, setLoading] = useState(false);

//   const fetchOrders = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem("authToken");

//       const response = await axios.get("http://localhost:5000/api/users/orders/myorders", {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       setOrders(response.data);
//     } catch (err: any) {
//       console.error("Failed to fetch orders:", err.response?.data?.message || err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   return (
//     <>
//       <div className="d-flex flex-column min-vh-100">
//         <Navbar />

//         <div className="container my-5 flex-grow-1">
//           <h2>Order Details</h2>
//           {loading ? (
//             <p>Loading your orders...</p>
//           ) : orders.length === 0 ? (
//             <p>No orders to display.</p>
//           ) : (
//             orders.map((order: any) => (
//               <div key={order._id} className="card p-3 mb-3">
//                 <p>
//                   <strong>Order ID:</strong> {order._id}
//                 </p>
//                 <p>
//                   <strong>Total Price:</strong> ₹{order.totalPrice}
//                 </p>
//                 <div className="mt-3">
//   <strong>Status:</strong> {order.orderStatus}

//   <div className="progress mt-2" style={{ height: "20px" }}>
//     <div
//       className="progress-bar"
//       role="progressbar"
//       style={{
//         width:
//           order.orderStatus === "Pending"
//             ? "25%"
//             : order.orderStatus === "Shipped"
//             ? "50%"
//             : order.orderStatus === "Out for Delivery"
//             ? "75%"
//             : "100%",
//       }}
//     >
//       {order.orderStatus}
//     </div>
//   </div>
// </div>


//              <div>
//   <strong>To:</strong>
//   {order?.shippingAddress ? (
//     <div>
//       {order.shippingAddress.addressLine1} <br />
//       {order.shippingAddress.addressLine2 && (
//         <>
//           {order.shippingAddress.addressLine2} <br />
//         </>
//       )}
//       {order.shippingAddress.city} <br />
//       {order.shippingAddress.state} <br />
//       {order.shippingAddress.postalCode} <br />
//       {order.shippingAddress.country} <br />
//       Phone: {order.shippingAddress.phone || "NA"}
//     </div>
//   ) : (
//     <span>No Address</span>
//   )}
// </div>



//                 <p>
//   <strong>Items:</strong>
// </p>
// {order.orderItems.map((item: any, idx: number) => (
//   <div key={idx} className="d-flex align-items-center mb-2">
//     <img
//       src={item.image}
//       alt={item.name}
//       style={{ width: "80px", height: "80px", objectFit: "cover", marginRight: "10px", borderRadius: "8px" }}
//     />
//     <div>
//       <p className="mb-1">
//         <strong>{item.name}</strong>
//       </p>
//       <p className="mb-1">
//         {item.qty} x ₹{item.price}
//       </p>
//     </div>
//   </div>
// ))}

//               </div>
//             ))
//           )}
//         </div>

//         <Footer />
//       </div>
//     </>
//   );
// };

// export default OrderDetails;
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

      const response = await axios.get(
        "http://localhost:5000/api/users/orders/myorders",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setOrders(response.data);
    } catch (err: any) {
      console.error(
        "Failed to fetch orders:",
        err.response?.data?.message || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getProgressWidth = (status: string) => {
    switch (status) {
      case "Pending":
        return "25%";
      case "Shipped":
        return "50%";
      case "Out for Delivery":
        return "75%";
      case "Delivered":
        return "100%";
      default:
        return "10%";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-warning";
      case "Shipped":
        return "bg-info";
      case "Out for Delivery":
        return "bg-primary";
      case "Delivered":
        return "bg-success";
      default:
        return "bg-secondary";
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Navbar />

      <div className="container my-5 flex-grow-1">
        <h2 className="fw-bold mb-4 text-center text-primary">
          <i className="bi bi-box-seam me-2"></i> My Orders
        </h2>

        {loading ? (
          <div className="text-center my-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2">Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center text-muted my-5">
            <i className="bi bi-cart-x display-3"></i>
            <p className="mt-3 fs-5">No orders to display.</p>
          </div>
        ) : (
          orders.map((order: any) => (
            <div
              key={order._id}
              className="card shadow-sm border-0 rounded-4 mb-4"
            >
              <div className="card-body">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">
                    Order{" "}
                    <span className="text-muted">#{order._id.slice(-6)}</span>
                  </h5>
                  <span
                    className={`badge ${getStatusColor(
                      order.orderStatus
                    )} px-3 py-2`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="progress mb-4" style={{ height: "10px" }}>
                  <div
                    className={`progress-bar ${getStatusColor(
                      order.orderStatus
                    )}`}
                    role="progressbar"
                    style={{ width: getProgressWidth(order.orderStatus) }}
                  ></div>
                </div>

                {/* Price + Address */}
                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <p className="mb-1">
                      <strong>Total Price:</strong>{" "}
                      <span className="text-success fs-5">
                        ₹{order.totalPrice}
                      </span>
                    </p>
                    <p className="mb-0">
                      <strong>Placed On:</strong>{" "}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="col-md-6">
                    <p className="mb-1">
                      <strong>Shipping Address:</strong>
                    </p>
                    {order?.shippingAddress ? (
                      <div className="small text-muted border rounded p-2 bg-light">
                        {order.shippingAddress.addressLine1} <br />
                        {order.shippingAddress.addressLine2 && (
                          <>
                            {order.shippingAddress.addressLine2} <br />
                          </>
                        )}
                        {order.shippingAddress.city},{" "}
                        {order.shippingAddress.state}{" "}
                        {order.shippingAddress.postalCode} <br />
                        {order.shippingAddress.country} <br />
                        📞 {order.shippingAddress.phone || "NA"}
                      </div>
                    ) : (
                      <span>No Address</span>
                    )}
                  </div>
                </div>

                {/* Items */}
                <h6 className="fw-bold mb-3">Items:</h6>
                <div className="row g-3">
                  {order.orderItems.map((item: any, idx: number) => (
                    <div key={idx} className="col-md-4 col-sm-6">
                      <div className="card h-100 border-0 shadow-sm">
                        {/* Image wrapper for consistent size */}
                        <div
                          className="d-flex align-items-center justify-content-center bg-light"
                          style={{ height: "200px", overflow: "hidden" }}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="img-fluid"
                            style={{
                              maxHeight: "100%",
                              maxWidth: "100%",
                              objectFit: "contain",
                            }}
                          />
                        </div>

                        <div className="card-body text-center">
                          <p className="card-title fw-bold small mb-1">
                            {item.name}
                          </p>
                          <p className="card-text text-muted small mb-0">
                            {item.qty} × ₹{item.price}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Footer />
    </div>
  );
};

export default OrderDetails;

