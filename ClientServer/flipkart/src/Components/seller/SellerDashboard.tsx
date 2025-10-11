import React, { useEffect } from "react";
import AddProduct from "../seller/AddProduct";
import MyProducts from "../seller/MyProduct";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";

const SellerDashboard: React.FC = () => {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  return (
    <>
      <Navbar />

      <div className="container-fluid bg-light" style={{ minHeight: "100vh" }}>
        <div className="row flex-nowrap">

          {/* Sidebar for large screens */}
          <aside className="d-none d-md-flex col-md-3 col-lg-2 bg-dark text-white p-4 flex-column vh-100 sticky-top shadow-lg rounded-end">
            <h4 className="mb-4 text-center">🛍 Seller Panel</h4>
            <ul className="nav flex-column">
              <li className="nav-item mb-2">
                <a href="#add" className="nav-link text-white fw-bold hover-shadow">
                  ➕ Add Product
                </a>
              </li>
              <li className="nav-item mb-2">
                <a href="#products" className="nav-link text-white fw-bold hover-shadow">
                  📦 My Products
                </a>
              </li>
              <li className="nav-item mb-2">
                <a href="/manageorders" className="nav-link text-white fw-bold hover-shadow">
                  🛒 Orders
                </a>
              </li>
              <li className="nav-item mb-2">
                <a href="#status" className="nav-link text-white fw-bold hover-shadow">
                  📊 Selling Status
                </a>
              </li>
            </ul>
          </aside>

          {/* Toggle button for mobile */}
          <div className="d-md-none bg-dark text-white p-2 d-flex justify-content-between align-items-center shadow-sm">
            <span className="fw-bold">Seller Panel</span>
            <button
              className="btn btn-outline-light btn-sm"
              data-bs-toggle="offcanvas"
              data-bs-target="#mobileSidebar"
            >
              ☰ Menu
            </button>
          </div>

          {/* Offcanvas Sidebar for small screens */}
          <div
            className="offcanvas offcanvas-start bg-dark text-white"
            tabIndex={-1}
            id="mobileSidebar"
          >
            <div className="offcanvas-header">
              <h5 className="offcanvas-title">Seller Panel</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="offcanvas"
              ></button>
            </div>
            <div className="offcanvas-body">
              <ul className="nav flex-column">
                <li className="nav-item mb-2">
                  <a
                    href="#add"
                    className="nav-link text-white fw-bold"
                    data-bs-dismiss="offcanvas"
                  >
                    ➕ Add Product
                  </a>
                </li>
                <li className="nav-item mb-2">
                  <a
                    href="#products"
                    className="nav-link text-white fw-bold"
                    data-bs-dismiss="offcanvas"
                  >
                    📦 My Products
                  </a>
                </li>
                <li className="nav-item mb-2">
                  <a href="/manageorders" className="nav-link text-white fw-bold">
                    🛒 Orders
                  </a>
                </li>
                <li className="nav-item mb-2">
                  <a href="#status" className="nav-link text-white fw-bold">
                    📊 Selling Status
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Content */}
          <main className="col p-4">
            {/* Add Product Section */}
            <section id="add" className="mb-5">
              <div className="card shadow-lg rounded-4 border-0">
                <div className="card-header bg-primary text-white rounded-top-4">
                  <h5 className="mb-0 fw-bold">➕ Add Product</h5>
                </div>
                <div className="card-body bg-white">
                  <AddProduct />
                </div>
              </div>
            </section>

            {/* My Products Section */}
            <section id="products" className="mt-5">
              <div className="card shadow-lg rounded-4 border-0">
                <div className="card-header bg-success text-white rounded-top-4">
                  <h5 className="mb-0 fw-bold">📦 My Products</h5>
                </div>
                <div className="card-body bg-white">
                  <MyProducts />
                </div>
              </div>
            </section>

            {/* Optional: Selling Status Section */}
            <section id="status" className="mt-5">
              <div className="card shadow-lg rounded-4 border-0">
                <div className="card-header bg-warning text-dark rounded-top-4">
                  <h5 className="mb-0 fw-bold">📊 Selling Status</h5>
                </div>
                <div className="card-body bg-white">
                  {/* You can add charts or stats here */}
                  <p className="text-muted">No data yet...</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      <Footer />

      {/* Extra Inline Styles */}
      <style>
        {`
          .nav-link:hover {
            background-color: rgba(255, 255, 255, 0.1);
            border-radius: 0.5rem;
          }
          .hover-shadow:hover {
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.2);
          }
          main section {
            transition: all 0.3s ease-in-out;
          }
        `}
      </style>
    </>
  );
};

export default SellerDashboard;
