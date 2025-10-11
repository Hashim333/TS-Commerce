import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { ContextType, myContext } from "./Context";
import { useContext, useEffect, useState } from "react";

interface Item {
  product: string;
  quantity: number;
  _id: string;
  name: string;
  price: number;
  image: string;
  size?: string;
  seller?: string;
}

interface LocationState {
  items: Item[];
}

const OrderProcess: React.FC = () => {
  const location = useLocation();
  const state = location.state as LocationState | null;
  const { user } = useContext(myContext) as ContextType;
  const navigate = useNavigate();
  const items = state?.items || [];

  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  useEffect(() => {
    if (user?.savedAddresses?.length) setSelectedAddressIndex(0);
  }, [user]);

  const calculatePrices = (cartItems: Item[]) => {
    const itemsPrice = cartItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const taxPrice = +(0.18 * itemsPrice).toFixed(2);
    const shippingPrice = itemsPrice > 1000 ? 0 : 50;
    const totalPrice = +(itemsPrice + taxPrice + shippingPrice).toFixed(2);
    return { itemsPrice, taxPrice, shippingPrice, totalPrice };
  };

  const handleBuyNow = () => {
    if (!user) return alert("Please login.");
    if (!user.savedAddresses || selectedAddressIndex === -1)
      return alert("Please select an address.");

    const selectedAddr = user.savedAddresses[selectedAddressIndex];

    // Pass items, selected address, and payment method to checkout page
    navigate("/checkout", {
      state: {
        items,
        selectedAddress: selectedAddr,
        paymentMethod,
      },
    });
  };

  return (
    <>
      <Navbar />
      <div className="container my-5">
        <h2 className="fw-bold text-primary mb-4">
          <i className="bi bi-receipt-cutoff me-2"></i> Order Summary
        </h2>

        {/* User & Address */}
        <div className="card shadow-sm border-0 rounded-3 mb-4">
          <div className="card-body">
            <h4 className="fw-bold mb-3">👤 User Details</h4>
            <p><strong>Name:</strong> {user?.username}</p>
            <p><strong>Email:</strong> {user?.email}</p>

            {user?.savedAddresses?.length ? (
              <>
                <label className="fw-bold mb-2">📍 Select Address:</label>
                <select
                  className="form-select mb-3"
                  value={selectedAddressIndex}
                  onChange={(e) =>
                    setSelectedAddressIndex(Number(e.target.value))
                  }
                >
                  {user.savedAddresses.map((addr, idx) => (
                    <option key={idx} value={idx}>
                      {`${addr.addressLine1}, ${addr.city}, ${addr.state}, ${addr.postalCode}, 📞 ${addr.phone}`}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <p className="text-muted">No saved addresses</p>
            )}

            {/* Payment method */}
            <label className="fw-bold mb-2">💳 Select Payment Method:</label>
            <select
              className="form-select"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="COD">Cash on Delivery</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Credit/Debit Card</option>
            </select>
          </div>
        </div>

        {/* Order Items */}
        <div className="card shadow-sm border-0 mt-4 mb-4">
          <div className="card-body">
            <h4 className="fw-bold mb-3">🛒 Order Items</h4>
            {items.length === 0 ? (
              <p className="text-muted">No items in your order.</p>
            ) : (
              <div className="row g-3">
                {items.map((item) => (
                  <div key={item._id} className="col-md-4 col-sm-6">
                    <div className="card h-100 border-0 shadow-sm">
                      <div
                        className="d-flex align-items-center justify-content-center bg-light"
                        style={{ height: "200px", overflow: "hidden" }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="img-fluid"
                          style={{ maxHeight: "100%", objectFit: "cover" }}
                        />
                      </div>
                      <div className="card-body text-center">
                        <p className="fw-bold small mb-1">{item.name}</p>
                        <p className="text-muted small mb-1">
                          ₹{item.price} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Price Summary */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h4 className="fw-bold mb-3">💰 Price Summary</h4>
            {(() => {
              const { itemsPrice, taxPrice, shippingPrice, totalPrice } =
                calculatePrices(items);
              return (
                <ul className="list-group list-group-flush">
                  <li className="list-group-item">Items: ₹{itemsPrice}</li>
                  <li className="list-group-item">Tax (18%): ₹{taxPrice}</li>
                  <li className="list-group-item">Shipping: ₹{shippingPrice}</li>
                  <li className="list-group-item fw-bold text-success">
                    Total: ₹{totalPrice}
                  </li>
                </ul>
              );
            })()}
            <button
              className="btn btn-success w-100 mt-3"
              onClick={handleBuyNow}
            >
              ✅ Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderProcess;
