import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

const SellerRequest: React.FC = () => {
  const [form, setForm] = useState({
    fullName: '',
    address: '',
    phone: '',
    businessInfo: '',
    itemsToSell: '',
  });

  const [user, setUser] = useState<any>(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (user?.isSellerRequestPending) {
      setMessage('❗ You already have a pending seller request.');
      return;
    }

    try {
      const res = await axios.post(
        'http://localhost:5000/api/users/sellerRequest',
        form,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        }
      );

      setMessage(res.data.message);

      // Update localStorage to reflect the new pending state
      const updatedUser = { ...user, isSellerRequestPending: true };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser); // also update local state

      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.message || '❌ Failed to request');
    }
  };

 
  if (!user || !user._id) return <><Navbar/><br/><h3> Please log in first.</h3></>;
  if (user.role === 'seller') return <><Navbar/><br/><h3> ✅ You're already a seller.</h3></>;
  if (user.isSellerRequestPending) return <> <Navbar/><br/><h3> ⌛ Your seller request is pending wait until we process your details Thank You.</h3></>;

  return (
   <>
   <Navbar/>
    <div className="container mt-5">
      <h3>Request to Become a Seller</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            name="fullName"
            placeholder="Full Name"
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <input
            name="address"
            placeholder="Address"
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <input
            name="phone"
            placeholder="Phone Number"
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            name="businessInfo"
            placeholder="Business Info"
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            name="itemsToSell"
            placeholder="Items to Sell"
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <button className="btn btn-primary" type="submit">Submit Request</button>
      </form>
      {message && <p className="mt-3">{message}</p>}
    </div>
    <Footer/>
    </>
  );
};

export default SellerRequest;
