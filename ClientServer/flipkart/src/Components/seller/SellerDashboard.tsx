import React from 'react';
import AddProduct from '../seller/AddProduct';
import MyProducts from '../seller/MyProduct';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

const SellerDashboard: React.FC = () => {
  return (
    <>
    <Navbar/>
    <div className="d-flex">
      <div className="sidebar bg-dark text-white p-3" style={{ minWidth: '200px', height: '100vh' }}>
        <h4>Seller Panel</h4>
        <ul className="list-unstyled">
          <li><a href="#add" className="text-white">Add Product</a></li>
          <li><a href="#products" className="text-white">My Products</a></li>
        </ul>
      </div>

      <div className="content p-4" style={{ flex: 1 }}>
        <div id="add">
          <AddProduct />
        </div>
        <hr />
        <div id="products">
          <MyProducts />
        </div>
      </div>
    </div>
    <Footer/>
    </>
  );
};

export default SellerDashboard;
