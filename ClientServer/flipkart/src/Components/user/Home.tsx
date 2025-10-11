import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { Link } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import ImageCarousel from "../commonForAll/ImageCarousel";
import { myContext } from "../user/Context";

type Product = {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: { _id: string; name: string };
  sizes?: string[];
};

type Category = { _id: string; name: string };

const sampleImages = [
  "https://img.freepik.com/free-vector/fashion-template-design_23-2150368863.jpg?semt=ais_items_boosted&w=740",
  "https://www.slidekit.com/wp-content/uploads/2022/02/clothing-brand-marketing-plan-slide-in-Free-fashion-and-apparel-design-google-slides-theme-jpg-webp.webp",
  "https://img.freepik.com/free-vector/gradient-boutique-twitch-banner_23-2149334951.jpg?w=740&t=st=1688913547~exp=1688914147~hmac=94409831cafabc2c57ebb777aa75213c7719b46b1c8a867334c9cda9bdff1093",
  "https://img.freepik.com/free-vector/fashion-collection-style-social-media-cover-template_23-2149956255.jpg",
  "https://0.s3.envato.com/files/224228803/Preview%20Image%20Set/Slide25.JPG",
  "https://www.slidekit.com/wp-content/uploads/2022/02/Free-fashion-and-apparel-design-google-slides-theme-1-jpg-webp.webp",
];

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const token = localStorage.getItem("authToken");
  const { wishlist = [], fetchWishlist = () => Promise.resolve() } =
    useContext(myContext) || {};

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchWishlist();
    window.scrollTo(0, 0);
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get<Category[]>(
        "http://localhost:5000/api/product/getAllCategory"
      );
      setCategories(res.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get<Product[]>(
        "http://localhost:5000/api/product/getallprd",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts(res.data);
    } catch (error) {
      console.error("Error fetching products", error);
    }
  };

  const isInWishlist = (productId: string) =>
    Array.isArray(wishlist) &&
    wishlist.some((item: any) => item && item._id === productId);

  const handleToggleWishlist = async (
    e: React.MouseEvent,
    productId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      if (window.confirm("You are not logged in. Do you want to login now?")) {
        window.location.href = "/login";
      }
      return;
    }
    try {
      await axios.put(
        `http://localhost:5000/api/users/wishlist/${productId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchWishlist();
    } catch (err) {
      console.error("Wishlist error:", err);
    }
  };

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      !selectedCategory ||
      product?.category?.name?.toLowerCase() === selectedCategory.toLowerCase();

    const min = minPrice === "" ? 0 : Number(minPrice);
    const max = maxPrice === "" ? 300000 : Number(maxPrice);

    const priceMatch = product.price >= min && product.price <= max;
    return categoryMatch && priceMatch;
  });

  return (
    <>
      <Navbar />

      {/* Filter Bar - Sticky */}
      <div className="filter-bar-container">
        <div className="filter-bar bg-light shadow-sm p-3 d-flex justify-content-between align-items-center">
          <select
            className="form-select"
            style={{ width: "200px" }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="d-flex align-items-center gap-2">
            <input
              type="number"
              className="form-control"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              style={{ width: "120px" }}
            />
            <span> - </span>
            <input
              type="number"
              className="form-control"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              style={{ width: "120px" }}
            />
          </div>

          <button
            className="btn btn-outline-secondary"
            onClick={() => {
              setSelectedCategory("");
              setMinPrice("");
              setMaxPrice("");
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Carousel */}
      <div className="container-fluid px-4 mt-2">
        <div className="row mb-4">
          <div className="col-12">
            <div className="carousel-wrapper">
              <ImageCarousel images={sampleImages} />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="row g-3 justify-content-center">
          <div className="col-12 mb-3">
            <h4 className="text-center fw-bold">✨ Our Products ✨</h4>
            <hr />
          </div>

          {filteredProducts.map((product) => (
            <div
              key={product._id}
              className="col-6 col-sm-4 col-md-3 col-lg d-flex justify-content-center"
              style={{ flex: "0 0 20%", maxWidth: "20%" }}
            >
              <div
                className="card product-card position-relative"
                style={{ width: "100%", maxWidth: "260px", height: "280px" }}
              >
                <Link
                  to={`/product/${product._id}`}
                  className="text-decoration-none h-100 d-block"
                >
                  <div className="image-wrapper h-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="product-image"
                      loading="lazy"
                    />
                  </div>
                </Link>

                <button
                  className="wishlist-icon btn position-absolute top-0 end-0 m-2 rounded-circle bg-white shadow-sm"
                  style={{ fontSize: "1.4rem" }}
                  onClick={(e) => handleToggleWishlist(e, product._id)}
                >
                  {isInWishlist(product._id) ? (
                    <FaHeart className="text-danger" />
                  ) : (
                    <FaRegHeart className="text-muted" />
                  )}
                </button>
              </div>
            </div>
          ))}

          {filteredProducts.length === 0 && (
            <div className="text-center py-5">
              <h5 className="text-muted">No products found 🚫</h5>
            </div>
          )}
        </div>
      </div>

      <Footer />

      <style>
        {`
          .filter-bar-container {
            position: sticky;
            top: 80px;
            z-index: 999;
            background: white;
          }

          .filter-bar {
            border-radius: 8px;
            gap: 1rem;
            white-space: nowrap;
          }

          .carousel-wrapper {
            height: 350px; /* 🔥 smaller height */
            overflow: hidden;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }

          .carousel-wrapper img {
            height: 100%;
            width: 100%;
            object-fit: cover;
          }

          .product-card {
            border: none;
            border-radius: 12px;
            transition: all 0.4s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            overflow: hidden;
            background: #fff;
            padding: 0;
          }

          .product-card:hover {
            transform: translateY(-8px) scale(1.03);
            box-shadow: 0 8px 22px rgba(0,0,0,0.2);
          }

          .image-wrapper {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f9f9f9;
          }

          .product-image {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            transition: transform 0.4s ease;
          }

          .product-card:hover .product-image {
            transform: scale(1.08);
          }

          .wishlist-icon:hover {
            transform: scale(1.2);
          }
        `}
      </style>
    </>
  );
};

export default Home;
