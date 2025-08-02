import React, { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import axios from "axios";
import { ContextType, myContext, User, SavedAddress } from "./Context"; 
import { useNavigate } from "react-router-dom";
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
  const { user, setUser } = useContext(myContext) as ContextType;

const navigate = useNavigate();
  const items = state?.items || [];
  console.log("Items received in OrderProcess:", items); 
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number>(0);
  const [newAddress, setNewAddress] = useState<SavedAddress>({
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    phone: 0,
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [editMode, setEditMode] = useState(false);

  // Set initial selected address when user data becomes available or changes
  useEffect(() => {
    if (user && user.savedAddresses && user.savedAddresses.length > 0) {
      setSelectedAddressIndex(0); // Select the first address by default
    } else {
      setSelectedAddressIndex(-1); // No address selected if none exist
    }
  }, [user]);

  const calculatePrices = (cartItems: Item[]) => {
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const taxPrice = +(0.18 * itemsPrice).toFixed(2);
    // Assuming free shipping for orders over ₹1000, otherwise ₹50
    const shippingPrice = itemsPrice > 1000 ? 0 : 50;
    const totalPrice = +(itemsPrice + taxPrice + shippingPrice).toFixed(2);

    return { itemsPrice, taxPrice, shippingPrice, totalPrice };
  };

  const handleBuyNow = async () => {
  if (!user || !user._id) {
    alert("User not logged in. Please log in to place an order.");
    return;
  }

  if (!paymentMethod) {
    alert("Please select a payment method.");
    return;
  }

  if (!user.savedAddresses || user.savedAddresses.length === 0 || selectedAddressIndex === -1) {
    alert("Please add and select a shipping address.");
    return;
  }

  // ✅ Make sure phone is a string
  const selectedAddr = {
    ...user.savedAddresses[selectedAddressIndex],
    phone: String(user.savedAddresses[selectedAddressIndex].phone || "")
  };

  const prices = calculatePrices(items);

  const orderItemsForBackend = items.map((item) => ({
    name: item.name,
    qty: item.quantity,
    image: item.image,
    price: item.price,
    size: item.size,
    product: item._id,
  }));

  const orderData = {
    orderItems: orderItemsForBackend,
    shippingAddress: selectedAddr,
    paymentMethod,
    itemsPrice: prices.itemsPrice,
    taxPrice: prices.taxPrice,
    shippingPrice: prices.shippingPrice,
    totalPrice: prices.totalPrice,
  };

  console.log("✅ Order Data Sent:", orderData); // Debugging

  try {
    const token = localStorage.getItem("authToken");
    const response = await axios.post(
      "http://localhost:5000/api/users/orders/placeorder",
      orderData,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.status === 201) {
      alert("Order placed successfully!");
      navigate("/order-details", { state: { orders: response.data.orders } });
      console.log(response.data);
    }
  } catch (err: any) {
    console.error("Failed to place order:", err.response?.data?.message || err.message);
    alert("Failed to place order: " + (err.response?.data?.message || "An unexpected error occurred."));
  }
};

  const handleAddressSave = async () => {
  if (!user || !user._id) {
    alert("User data is not available. Please log in.");
    return;
  }

  if (!newAddress.addressLine1 || !newAddress.city || !newAddress.state || !newAddress.postalCode || !newAddress.country || !newAddress.phone) {
    alert("Please fill in all required address fields.");
    return;
  }

  try {
    const token = localStorage.getItem("authToken");
    const response = await axios.put(
      `http://localhost:5000/api/users/saveAddress/profile/${user._id}`, 
      { newAddress },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    
    setUser((prevUser: User | null) => {
      if (!prevUser) return null;
      const updatedUser: User = {
        ...prevUser,
        savedAddresses: response.data.addresses,
      };
      localStorage.setItem("userProfile", JSON.stringify(updatedUser));
      return updatedUser;
    });

    setSelectedAddressIndex(response.data.addresses.length - 1);
    setEditMode(false); // Exit edit mode

    setNewAddress({
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      phone: 0,
    });
    alert("Address saved successfully!");
  } catch (err: any) {
    console.error("Failed to save address:", err.response?.data?.message || err.message);
    alert("Failed to save address: " + (err.response?.data?.message || "An unexpected error occurred."));
  }
};

  return (
    <>
      <Navbar />
      <div className="container mt-5">
        <h2>Order Summary</h2>

        <div className="mt-4">
          <h4>User Details</h4>
          <p>
            <strong>Name:</strong> {user?.username}
          </p>
          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          {user?.savedAddresses && user.savedAddresses.length > 0 ? (
            <>
              <label>
                <strong>Select Address:</strong>
              </label>
              <select
                className="form-control mb-2"
                value={selectedAddressIndex !== -1 ? selectedAddressIndex : ""} // Handle -1 for no selection
                onChange={(e) => setSelectedAddressIndex(Number(e.target.value))}
              >
                {user.savedAddresses.map((addr: SavedAddress, idx: number) => ( // Explicitly typed addr and idx
                  <option key={idx} value={idx}>
                    {`${addr.addressLine1}, ${addr.city}, ${addr.state}, ${addr.postalCode}, ${addr.phone}`}
                  </option>
                ))}
              </select>
              <button className="btn btn-warning" onClick={() => setEditMode(true)}>
                Add New Address
              </button>
            </>
          ) : (
            <>
              <p>
                <strong>No Address Found</strong>
              </p>
              <button className="btn btn-primary" onClick={() => setEditMode(true)}>
                Add Address
              </button>
            </>
          )}

          <p className="mt-2">
            <strong>Selected Address:</strong>
            {user?.savedAddresses && user.savedAddresses[selectedAddressIndex]
              ? `${user.savedAddresses[selectedAddressIndex].addressLine1}, ${
                  user.savedAddresses[selectedAddressIndex].addressLine2 ? user.savedAddresses[selectedAddressIndex].addressLine2 + ', ' : ''
                }${user.savedAddresses[selectedAddressIndex].city}, ${user.savedAddresses[selectedAddressIndex].state}, ${user.savedAddresses[selectedAddressIndex].postalCode}, ${user.savedAddresses[selectedAddressIndex].country}, Phone: ${user.savedAddresses[selectedAddressIndex].phone}`
              : "No address selected"}
          </p>

          {editMode && (
            <div className="mt-3 card p-3">
              <h5>Add New Address</h5>
              <input
                className="form-control mb-2"
                placeholder="Address Line 1 (Required)"
                value={newAddress.addressLine1}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, addressLine1: e.target.value })
                }
              />
              <input
                className="form-control mb-2"
                placeholder="Address Line 2 (Optional)"
                value={newAddress.addressLine2}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, addressLine2: e.target.value })
                }
              />
              <input
                className="form-control mb-2"
                placeholder="City (Required)"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, city: e.target.value })
                }
              />
              <input
                className="form-control mb-2"
                placeholder="State (Required)"
                value={newAddress.state}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, state: e.target.value })
                }
              />
              <input
                className="form-control mb-2"
                placeholder="Postal Code (Required)"
                value={newAddress.postalCode}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, postalCode: e.target.value })
                }
              />
              <input
                className="form-control mb-2"
                placeholder="Country (Required)"
                value={newAddress.country}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, country: e.target.value })
                }
              />
              {/* <input
                className="form-control mb-2"
                placeholder="Phone Number (Required)"
                type="number"
                value={newAddress.phone === 0 ? "" : newAddress.phone} // Show empty if 0
                onChange={(e) =>
                  setNewAddress({ ...newAddress, phone: Number(e.target.value) })
                }
              /> */}
              <input
  className="form-control mb-2"
  placeholder="Phone Number (Required)"
  type="number"
  value={newAddress.phone || ""} 
  onChange={(e) =>
    setNewAddress({
      ...newAddress,
      phone: e.target.value === "" ? 0 : Number(e.target.value), 
    })
  }
/>


              <div className="d-flex justify-content-end">
                <button className="btn btn-success me-2" onClick={handleAddressSave}>
                  Save Address
                </button>
                <button className="btn btn-secondary" onClick={() => setEditMode(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
          <div className="mt-4">
            <h4>Payment Method:</h4>
            <select
              className="form-control mb-3"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="UPI">UPI</option>
              <option value="Card">Credit/Debit Card</option>
            </select>
          </div>

          <div className="mt-4">
            <h4>Price Summary:</h4>
            {(() => {
              const { itemsPrice, taxPrice, shippingPrice, totalPrice } = calculatePrices(items);
              return (
                <>
                  <p>
                    <strong>Items Price:</strong> ₹{itemsPrice}
                  </p>
                  <p>
                    <strong>Tax (18%):</strong> ₹{taxPrice}
                  </p>
                  <p>
                    <strong>Shipping:</strong> ₹{shippingPrice}
                  </p>
                  <p>
                    <strong>Total:</strong> ₹{totalPrice}
                  </p>
                  <button className="btn btn-success" onClick={handleBuyNow}>
                    Buy Now
                  </button>
                </>
              );
            })()}
          </div>
        </div>

        <div className="mt-4">
          <h4>Order Items:</h4>
          {items.length === 0 ? (
            <p>No items in your order.</p>
          ) : (
            items.map((item) => (
              <div key={item._id} className="card p-3 mb-3 d-flex flex-row align-items-center">
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: "100px", height: "100px", objectFit: "cover", marginRight: "1rem" }}
                />
                <div>
                  <p className="mb-1">
                    <strong>Name:</strong> {item.name}
                  </p>
                  <p className="mb-1">
                    <strong>Price:</strong> ₹{item.price}
                  </p>
                  <p className="mb-1">
                    <strong>Quantity:</strong> {item.quantity}
                  </p>
                  {item.size && (
                    <p className="mb-1">
                      <strong>Size:</strong> {item.size}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderProcess;