import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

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

  if (loading) return <p>Loading users...</p>;

  return (
    <>
     <Navbar/>
    <div className="container mt-4">
       
      <h2 className="mb-4">Manage Users</h2>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.isBanned ? 'Banned' : 'Active'}</td>
              <td>
                {user.role !== 'admin' && (
                  <button
                    className={`btn btn-${user.isBanned ? 'success' : 'danger'}`}
                    onClick={() => handleBanUnban(user._id, !user.isBanned)}
                  >
                    {user.isBanned ? 'Unban' : 'Ban'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <Footer/>
    </>
  );
};

export default ManageUsers;
