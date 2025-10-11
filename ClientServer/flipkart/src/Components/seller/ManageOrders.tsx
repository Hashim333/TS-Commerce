// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Table,
//   Form,
//   Card,
//   Container,
//   Row,
//   Col,
//   Badge,
//   Spinner,
// } from "react-bootstrap";
// import "bootstrap/dist/css/bootstrap.min.css";
// import Footer from "../commonForAll/Footer";
// import Navbar from "../commonForAll/Navbar";

// interface OrderItem {
//   product: {
//     _id: string;
//     name: string;
//     price: number;
//   };
//   qty: number;
//   price: number;
// }

// interface Order {
//   _id: string;
//   user?: { name: string; email: string };
//   orderItems: OrderItem[];
//   status: string;
//   createdAt: string;
// }

// const ManageOrders: React.FC = () => {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);

//   useEffect(() => {
//     const fetchOrders = async () => {
//       try {
//         const token = localStorage.getItem("authToken");
//         const res = await axios.get(
//           "http://localhost:5000/api/seller/seller-orders",
//           {
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );
//         setOrders(res.data);
//       } catch (error) {
//         console.error("Error fetching orders", error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchOrders();
//   }, []);

//   const handleStatusChange = async (id: string, newStatus: string) => {
//     try {
//       const token = localStorage.getItem("authToken");

//       await axios.put(
//         `http://localhost:5000/api/seller/order/${id}/status`,
//         { newStatus },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setOrders((prevOrders) =>
//         prevOrders.map((order) =>
//           order._id === id ? { ...order, status: newStatus } : order
//         )
//       );
//     } catch (error) {
//       console.error("Error updating order", error);
//     }
//   };

//   const getBadgeVariant = (status: string) => {
//     switch (status) {
//       case "Pending":
//         return "warning";
//       case "Shipped":
//         return "info";
//       case "Delivered":
//         return "success";
//       case "Cancelled":
//         return "danger";
//       default:
//         return "secondary";
//     }
//   };

//   if (loading) {
//     return (
//       <div className="d-flex justify-content-center align-items-center vh-100">
//         <Spinner animation="border" variant="primary" />
//         <span className="ms-2">Loading orders...</span>
//       </div>
//     );
//   }

//   return (
//     <>
//       <Navbar />
//       <Container className="mt-5">
//         <Row className="justify-content-center mb-4">
//           <Col md={10}>
//             <Card className="shadow-lg border-0 rounded-4">
//               <Card.Header className="bg-dark text-white text-center rounded-top-4">
//                 <h3 className="mb-0">📦 Manage Orders</h3>
//               </Card.Header>
//               <Card.Body>
//                 {orders.length > 0 ? (
//                   <Table
//                     striped
//                     bordered
//                     hover
//                     responsive
//                     className="align-middle text-center"
//                   >
//                     <thead className="table-dark">
//                       <tr>
//                         <th>Customer</th>
//                         <th>Products</th>
//                         <th>Status</th>
//                         <th>Ordered At</th>
//                         <th>Actions</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {orders.map((order) => (
//                         <tr key={order._id}>
//                           <td>
//                             <strong>{order.user?.name}</strong>
//                             <br />
//                             <small className="text-muted">
//                               {order.user?.email}
//                             </small>
//                           </td>
//                           <td className="text-start">
//                             {order.orderItems.map((item, i) => (
//                               <div key={i} className="mb-1">
//                                 <i className="bi bi-bag-check text-primary me-1"></i>
//                                 {item.product?.name} × {item.qty} —{" "}
//                                 <strong>₹{item.price}</strong>
//                               </div>
//                             ))}
//                           </td>
//                           <td>
//                             <Badge pill bg={getBadgeVariant(order.status)}>
//                               {order.status}
//                             </Badge>
//                           </td>
//                           <td>
//                             {new Date(order.createdAt).toLocaleString()}
//                           </td>
//                           <td>
//                             <Form.Select
//                               size="sm"
//                               className="rounded-pill shadow-sm"
//                               value={order.status}
//                               onChange={(e) =>
//                                 handleStatusChange(order._id, e.target.value)
//                               }
//                             >
//                               <option value="Pending">Pending</option>
//                               <option value="Shipped">Shipped</option>
//                               <option value="Delivered">Delivered</option>
//                               <option value="Cancelled">Cancelled</option>
//                             </Form.Select>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </Table>
//                 ) : (
//                   <div className="text-center py-4">
//                     <h5 className="text-muted">No orders found 😕</h5>
//                   </div>
//                 )}
//               </Card.Body>
//             </Card>
//           </Col>
//         </Row>
//       </Container>
//       <Footer />
//     </>
//   );
// };

// export default ManageOrders;
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Table,
  Form,
  Card,
  Container,
  Row,
  Col,
  Badge,
  Spinner,
  Toast,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import Footer from "../commonForAll/Footer";
import Navbar from "../commonForAll/Navbar";

interface OrderItem {
  product: {
    _id: string;
    name: string;
    price: number;
  };
  qty: number;
  price: number;
}

interface Order {
  _id: string;
  user?: { name: string; email: string };
  orderItems: OrderItem[];
  orderStatus: string; // ✅ match backend
  createdAt: string;
}

const ManageOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{ show: boolean; message: string; type: "success" | "danger" }>({
    show: false,
    message: "",
    type: "success",
  });

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get("http://localhost:5000/api/seller/seller-orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data);
      } catch (error) {
        console.error("Error fetching orders", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Update order status
  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.put(
        `http://localhost:5000/api/seller/order/${id}/status`,
        { newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === id ? { ...order, orderStatus: newStatus } : order
        )
      );

      setToast({ show: true, message: res.data.message, type: "success" });
    } catch (error: any) {
      console.error("Error updating order", error);
      setToast({ show: true, message: "Failed to update order", type: "danger" });
    }
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case "Pending":
        return "warning";
      case "Processing":
        return "secondary";
      case "Shipped":
        return "info";
      case "Out for Delivery":
        return "primary";
      case "Delivered":
        return "success";
      case "Cancelled":
        return "danger";
      case "Returned":
        return "dark";
      default:
        return "light";
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
        <span className="ms-2">Loading orders...</span>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <Container className="mt-5">
        <Row className="justify-content-center mb-4">
          <Col md={10}>
            <Card className="shadow-lg border-0 rounded-4">
              <Card.Header className="bg-dark text-white text-center rounded-top-4">
                <h3 className="mb-0">📦 Manage Orders</h3>
              </Card.Header>
              <Card.Body>
                {orders.length > 0 ? (
                  <Table striped bordered hover responsive className="align-middle text-center">
                    <thead className="table-dark">
                      <tr>
                        <th>Customer</th>
                        <th>Products</th>
                        <th>Status</th>
                        <th>Ordered At</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <strong>{order.user?.name}</strong>
                            <br />
                            <small className="text-muted">{order.user?.email}</small>
                          </td>
                          <td className="text-start">
                            {order.orderItems.map((item, i) => (
                              <div key={i} className="mb-1">
                                <i className="bi bi-bag-check text-primary me-1"></i>
                                {item.product?.name} × {item.qty} — <strong>₹{item.price}</strong>
                              </div>
                            ))}
                          </td>
                          <td>
                            <Badge pill bg={getBadgeVariant(order.orderStatus)}>
                              {order.orderStatus}
                            </Badge>
                          </td>
                          <td>{new Date(order.createdAt).toLocaleString()}</td>
                          <td>
                            <Form.Select
                              size="sm"
                              className="rounded-pill shadow-sm"
                              value={order.orderStatus}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                              <option value="Returned">Returned</option>
                            </Form.Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <div className="text-center py-4">
                    <h5 className="text-muted">No orders found 😕</h5>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Toast Notification */}
      <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
        <Toast
          bg={toast.type}
          show={toast.show}
          onClose={() => setToast({ ...toast, show: false })}
          delay={3000}
          autohide
        >
          <Toast.Body className="text-white">{toast.message}</Toast.Body>
        </Toast>
      </div>

      <Footer />
    </>
  );
};

export default ManageOrders;
