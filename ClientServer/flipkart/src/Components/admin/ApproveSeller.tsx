import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';
import { Spinner, Badge, Card, Button } from 'react-bootstrap';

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
      await axios.put(
        `http://localhost:5000/api/admin/approve/${userId}`,
        { status: action },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        }
      );
      alert(`Seller request ${action}`);
      fetchRequests(); // refresh list
    } catch (err) {
      console.error(`Failed to ${action} seller`, err);
      alert(`Failed to ${action} seller`);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" role="status" />
        <span className="ms-2">Loading seller requests...</span>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <div className="container mt-5 mb-5 flex-grow-1">
        <Card className="shadow-lg border-0 rounded-3">
          <Card.Body>
            <h2 className="mb-4 text-center text-primary">Pending Seller Requests</h2>

            {requests.length === 0 ? (
              <p className="text-center text-muted">No pending seller requests.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle text-center">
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
                    {requests.map((user) => (
                      <tr key={user._id}>
                        <td className="fw-bold">{user.username}</td>
                        <td>{user.email}</td>
                        <td>{user.sellerRequest.fullName}</td>
                        <td>{user.sellerRequest.phone}</td>
                        <td>{user.sellerRequest.address}</td>
                        <td>{user.sellerRequest.businessInfo}</td>
                        <td>{user.sellerRequest.itemsToSell}</td>
                        <td>
                          <Badge
                            bg={
                              user.sellerRequest.status === 'approved'
                                ? 'success'
                                : user.sellerRequest.status === 'rejected'
                                ? 'danger'
                                : 'secondary'
                            }
                          >
                            {user.sellerRequest.status.toUpperCase()}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant="success"
                            size="sm"
                            className="rounded-pill px-3 me-2"
                            onClick={() => handleAction(user._id, 'approved')}
                          >
                            <FaCheckCircle className="me-1" /> Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            className="rounded-pill px-3"
                            onClick={() => handleAction(user._id, 'rejected')}
                          >
                            <FaTimesCircle className="me-1" /> Reject
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <Footer />
      </div>
    </div>
  );
};

export default ApproveSeller;
