import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { Form, Button, Card } from "react-bootstrap";
import axios from "axios";

export const Checkout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { items, selectedAddress, paymentMethod: selectedMethod } =
    (location.state as any) || {};

  const [paymentMethod, setPaymentMethod] = useState(selectedMethod || "COD");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const handlePlaceOrder = async () => {
    if (!items || items.length === 0) return alert("No items to order.");
    if (!selectedAddress) return alert("No shipping address selected.");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/users/orders/placeorder",
        {
          orderItems: items.map((i: any) => ({
            product: i._id,
            qty: i.quantity,
            size: i.size,
          })),
          shippingAddress: selectedAddress,
          paymentMethod,
          ...(paymentMethod === "UPI" && { upiId }),
          ...(paymentMethod === "CARD" && { cardNumber, cardExpiry, cardCvv }),
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        }
      );

      alert("Order placed successfully!");
      navigate(`/order-details`, { state: { orders: res.data.orders } });
    } catch (err) {
      console.error("Order error:", err);
      alert("Failed to place order.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container my-4 flex-grow-1">
        <h3 className="fw-bold mb-4 border-bottom pb-2">Checkout</h3>

        <Card className="p-4 shadow-sm">
          <Form>
            {/* Payment Method */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Payment Method</Form.Label>
              <Form.Check
                type="radio"
                label="Cash on Delivery"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <Form.Check
                type="radio"
                label="UPI"
                value="UPI"
                checked={paymentMethod === "UPI"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <Form.Check
                type="radio"
                label="Credit/Debit Card"
                value="CARD"
                checked={paymentMethod === "CARD"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
            </Form.Group>

            {/* UPI */}
            {paymentMethod === "UPI" && (
              <Form.Group className="mb-3">
                <Form.Label>UPI ID</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </Form.Group>
            )}

            {/* Card */}
            {paymentMethod === "CARD" && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Card Number</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Expiry</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>CVV</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="***"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </Form.Group>
              </>
            )}

            <Button className="mt-3" variant="success" onClick={handlePlaceOrder}>
              Place Order
            </Button>
          </Form>
        </Card>
      </div>
      <Footer />
    </div>
  );
};
