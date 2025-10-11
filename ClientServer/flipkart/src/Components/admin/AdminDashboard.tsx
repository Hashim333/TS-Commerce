import React from 'react';
import { Link } from 'react-router-dom';
import './AdminDashboard.css';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

const AdminDashboard: React.FC = () => {
  return (
    <>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />
        
        <div className="container flex-grow-1 py-5">
          <h2 className="text-center mb-4">Admin Dashboard</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-4">
              <Link to="/admin/products" className="admin-card d-block text-center">📦 Manage Products</Link>
            </div>
            <div className="col-md-4">
              <Link to="/manageUser" className="admin-card d-block text-center">👥 Manage Users</Link>
            </div>
            <div className="col-md-4">
              <Link to="/sellerApprove" className="admin-card d-block text-center">✅ Approve Sellers</Link>
              
            </div>
            <div className="col-md-4">
              <Link to="/viewOrders" className="admin-card d-block text-center">✅ View All Orders</Link>
            </div>
            <div className="col-md-4">
              <Link to="/admin/messages" className="admin-card d-block text-center">✅ View All Message</Link>
            </div>
            {/* <div className="col-md-4">
              <Link to="/orders" className="admin-card d-block text-center">✅ View All Orders</Link>
            </div>   */}
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default AdminDashboard;
