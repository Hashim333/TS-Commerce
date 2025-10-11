import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';
import { Spinner, Badge, Button, Card } from 'react-bootstrap';

type User = {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'seller' | 'admin';
  isBanned: boolean;
};

const ManageUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await axios.get<User[]>('http://localhost:5000/api/admin/getAllUsers', {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBanUnban = async (userId: string, ban: boolean) => {
    try {
      const url = `http://localhost:5000/api/admin/${ban ? 'ban' : 'unban'}/${userId}`;
      await axios.put(url, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });
      alert(`User ${ban ? 'banned' : 'unbanned'} successfully`);
      fetchUsers(); // refresh list
    } catch (err) {
      console.error(`Failed to ${ban ? 'ban' : 'unban'} user`, err);
      alert(`Failed to ${ban ? 'ban' : 'unban'} user`);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" role="status" />
        <span className="ms-2">Loading users...</span>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Navbar at top */}
      <Navbar />

      {/* Main content (grows to push footer down) */}
      <div className="container mt-5 mb-5 flex-grow-1">
        <Card className="shadow-lg border-0 rounded-3">
          <Card.Body>
            <h2 className="mb-4 text-center text-primary">Manage Users</h2>
            <div className="table-responsive">
              <table className="table table-hover align-middle text-center">
                <thead className="table-dark">
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="fw-bold">{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <Badge
                          bg={
                            user.role === 'admin'
                              ? 'danger'
                              : user.role === 'seller'
                              ? 'warning'
                              : 'info'
                          }
                        >
                          {user.role.toUpperCase()}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={user.isBanned ? 'secondary' : 'success'}>
                          {user.isBanned ? 'Banned' : 'Active'}
                        </Badge>
                      </td>
                      <td>
                        {user.role !== 'admin' && (
                          <Button
                            variant={user.isBanned ? 'success' : 'danger'}
                            size="sm"
                            className="rounded-pill px-3"
                            onClick={() => handleBanUnban(user._id, !user.isBanned)}
                          >
                            {user.isBanned ? 'Unban' : 'Ban'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Footer fixed at bottom */}
      <div style={{ marginTop: 'auto' }}>
        <Footer />
      </div>
    </div>
  );
};

export default ManageUsers;
