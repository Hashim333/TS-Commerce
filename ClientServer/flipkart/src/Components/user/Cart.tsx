import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { FaPlus, FaMinus, FaTrash } from 'react-icons/fa';
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';
import { myContext } from './Context';
import { useNavigate } from 'react-router-dom';
import { log } from 'console';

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
  const setItems = context?.setItems || (() => {});
  const fetchCart = context?.fetchCart || (() => {});

  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<CartItem[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = () => {
    setSelectAll((prev) => {
      const newValue = !prev;
      setSelectedItems(newValue ? items : []);
      return newValue;
    });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, item: CartItem) => {
  if (e.target.checked) {
    if (!selectedItems.some(i => i._id === item._id)) {
      const newSelected = [...selectedItems, item];
      setSelectedItems(newSelected);

      if (newSelected.length === items.length) {
        setSelectAll(true);
      }
    }
  } else {
    const newSelected = selectedItems.filter(i => i._id !== item._id);
    setSelectedItems(newSelected);
    setSelectAll(false);
  }
};

// console.log("kkk",selectedItems);

  const handleBuy = () => {
  if (selectedItems.length === 0) {
    alert('Please select at least one item to continue.');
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

  const userData = JSON.parse(localStorage.getItem('user') || '{}');

  navigate('/OrderProcess', {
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
            Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`,
          },
        }
      );
      fetchCart();
    } catch (err) {
      console.error('Failed to update quantity', err);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    const confirmDelete = window.confirm('Remove this item from the cart?');
    if (!confirmDelete) return;

    setLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/users/cart/remove/${itemId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`,
        },
      });
      alert('Item removed');
      fetchCart();
    } catch (err) {
      console.error('Failed to remove item', err);
    } finally {
      setLoading(false);
    }
  };

  const getItemTotal = (item: CartItem) => item.product.price * item.quantity;

  useEffect(() => {
    fetchCart();
    setLoading(false);
  }, [fetchCart]);

  useEffect(() => {
    const sum = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    setTotal(sum);
  }, [items]);

  if (loading) return <p className="text-center my-5">Loading cart items…</p>;

  return (
    <>
      <Navbar />
      <div className="container my-4">
        <h2>My Cart</h2>

        <div className="d-flex justify-content-center mb-3">
          <input
            type="checkbox"
            className="form-check-input"
            id="selectAll"
            style={{ width: '20px', height: '20px', border: '1px solid' }}
            checked={selectAll}
            onChange={handleSelectAll}
          />
          <label className="form-check-label ms-2" htmlFor="selectAll">
            Select All
          </label>
        </div>

        {items.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <div className="list-group">
            {items.map((item) => (
              <div key={item._id} className="list-group-item d-flex align-items-center">
                <input
                  type="checkbox"
                  style={{ width: '20px', height: '20px', marginRight: '15px' }}
                  checked={selectedItems.some((i) => i._id === item._id)}
                  onChange={(e) => handleCheckboxChange(e, item)}
                />
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  className="me-3"
                />
                <div className="flex-grow-1">
                  <h5>{item.product.name}</h5>
                  <h6>Size: {item.size}</h6>
                  <p>₹{getItemTotal(item)}</p>
                </div>
                <div className="d-flex align-items-center">
                  <button className="btn btn-outline-secondary btn-sm me-2" onClick={() => updateQuantity(item._id, -1)}>
                    <FaMinus />
                  </button>
                  <span>{item.quantity}</span>
                  <button className="btn btn-outline-secondary btn-sm ms-2" onClick={() => updateQuantity(item._id, 1)}>
                    <FaPlus />
                  </button>
                </div>
                <button className="btn btn-danger btn-sm ms-3" onClick={() => removeItem(item._id)}>
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <>
            <div className="mt-4 p-3 bg-light border rounded">
              <h4>Total Amount: ₹{total}</h4>
            </div>
            <div className="text-end mt-3">
             <button className="btn btn-success" onClick={handleBuy}>
  Buy Selected Items
</button>

            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
};
