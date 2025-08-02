import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

type SellerRequest = {
  fullName: string;
  address: string;
  phone: number;
  businessInfo: string;
  itemsToSell: string;
  status: string;
};

type User = {
  _id: string;
  email: string;
  username: string;
  sellerRequest: SellerRequest;
};

const ApproveSeller: React.FC = () => {
  const [requests, setRequests] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await axios.get<User[]>('http://localhost:5000/api/admin/sellerRequest', {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      setRequests(res.data);
    } catch (err) {
      console.error('Error fetching seller requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (userId: string, action: 'approved' | 'rejected') => {
    try {
      await axios.put(`http://localhost:5000/api/admin/approve/${userId}`, 
      { status: action }, 
      {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      alert(`Seller request ${action}`);
      fetchRequests(); // refresh list
    } catch (err) {
      console.error(`Failed to ${action} seller`, err);
      alert(`Failed to ${action} seller`);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container my-5">
        <h2>Pending Seller Requests</h2>
        {loading ? (
          <p>Loading...</p>
        ) : requests.length === 0 ? (
          <p>No pending seller requests.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Business Info</th>
                  <th>Items to Sell</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(user => (
                  <tr key={user._id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.sellerRequest.fullName}</td>
                    <td>{user.sellerRequest.phone}</td>
                    <td>{user.sellerRequest.address}</td>
                    <td>{user.sellerRequest.businessInfo}</td>
                    <td>{user.sellerRequest.itemsToSell}</td>
                    <td>{user.sellerRequest.status}</td>
                    <td>
                      <button
                        className="btn btn-success me-2"
                        onClick={() => handleAction(user._id, 'approved')}
                      >
                        <FaCheckCircle /> Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleAction(user._id, 'rejected')}
                      >
                        <FaTimesCircle /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default ApproveSeller;
