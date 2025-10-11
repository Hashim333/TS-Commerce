import React, { useContext, useEffect, useState } from "react";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaHeart, FaRegHeart, FaShoppingCart } from "react-icons/fa";
import { myContext } from "./Context";

type Product = {
  _id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  colors: { name: string; quantity: number }[];
  sizes: string[];
  quantity: number;
  rating: number;
  numReviews: number;
  brand: string;
  category?: { _id: string; name: string };
};

const ProductCard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedByCategory, setRelatedByCategory] = useState<Product[]>([]);
  const [relatedByBrand, setRelatedByBrand] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1); // ✅ Quantity State
  const navigate = useNavigate();

  const {
    items: cartItems = [],
    fetchCart = () => Promise.resolve(),
    wishlist = [],
    fetchWishlist = () => Promise.resolve(),
  } = useContext(myContext) || {};

  // ✅ States for selected options
  const [selectedSizes, setSelectedSizes] = useState<{ [productId: string]: string }>({});
  const [selectedColors, setSelectedColors] = useState<{ [productId: string]: string }>({});

  const selectedSize = product ? selectedSizes[product._id] || "" : "";
  const selectedColor = product ? selectedColors[product._id] || "" : "";

  const isInCart = (productId: string, size: string): boolean =>
    cartItems.some((item) => item.product._id === productId && item.size === size);

  const isInWishlist = (productId: string) =>
    Array.isArray(wishlist) &&
    wishlist.some(
      (item: any) =>
        item && (item._id === productId || item?.product?._id === productId)
    );

  const handleSizeChange = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const handleColorChange = (productId: string, color: string) => {
    setSelectedColors((prev) => ({
      ...prev,
      [productId]: color,
    }));
  };

  const handleBuy = (product: Product) => {
    if (product.sizes?.length && !selectedSize) {
      alert("Please select a size before buying");
      return;
    }
    if (product.colors?.length && !selectedColor) {
      alert("Please select a color before buying");
      return;
    }

    const orderItem = {
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize,
      color: selectedColor,
      quantity: quantity,
    };
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    navigate("/OrderProcess", { state: { items: [orderItem], user: userData } });
  };

  const handleCart = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if ((product as any)?.sizes?.length && !selectedSize) {
      alert("Please select a size");
      return;
    }
    if ((product as any)?.colors?.length && !selectedColor) {
      alert("Please select a color");
      return;
    }

    const token = localStorage.getItem("authToken");
    if (!token) {
      if (window.confirm("You are not logged in. Do you want to login now?")) {
        window.location.href = "/login";
      }
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/users/cart/add/${productId}`,
        { productId, size: selectedSize, color: selectedColor, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Added to cart!");
      navigate("/cart");
    } catch (err) {
      console.error("Cart error", err);
      alert("Failed to add to cart");
    }
  };

  const handleToggleWishlist = async (productId: string) => {
    const token = localStorage.getItem("authToken");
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
      alert("Failed to update wishlist.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await axios.get<Product>(
          `http://localhost:5000/api/product/getProductById/${id}`
        );
        const currentProduct = res.data;
        setProduct(currentProduct);

        if (currentProduct.category?._id) {
          const relatedRes = await axios.get<Product[]>(
            `http://localhost:5000/api/product/getRealtedProducts/${currentProduct.category._id}`
          );
          setRelatedByCategory(
            relatedRes.data.filter((p) => p._id !== currentProduct._id)
          );
        }

        if (currentProduct.brand) {
          const brandRes = await axios.get<Product[]>(
            `http://localhost:5000/api/product/getProductsByBrand/${currentProduct.brand}`
          );
          setRelatedByBrand(
            brandRes.data.filter((p) => p._id !== currentProduct._id)
          );
        }

        fetchCart();
        fetchWishlist();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <p className="text-center my-5">Loading product…</p>;
  if (!product) return <p className="text-center my-5">Product not found.</p>;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container py-5 flex-grow-1">
        <div className="row g-4">
          {/* LEFT: Product Image */}
          <div className="col-md-5 text-center">
            <div className="position-relative">
              <img
                src={product.image}
                alt={product.name}
                className="img-fluid shadow product-image-main"
                style={{ maxHeight: "420px" }}
              />
              <button
                className="btn btn-light rounded-circle shadow position-absolute wishlist-btn"
                style={{ top: "10px", right: "10px" }}
                onClick={() => handleToggleWishlist(product._id)}
              >
                {isInWishlist(product._id) ? (
                  <FaHeart className="text-danger fs-4" />
                ) : (
                  <FaRegHeart className="text-muted fs-4" />
                )}
              </button>
            </div>
          </div>

          {/* RIGHT: Product Details */}
          <div className="col-md-7">
            <div className="p-4 product-details-card">
              <h2 className="product-title">{product.name}</h2>
              <p className="text-muted mb-2">Brand: {product.brand}</p>
              <h4 className="product-price">₹{product.price}</h4>
              <p className="product-description">{product.description}</p>

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div className="mb-4">
                  <label className="fw-bold d-block mb-2">Available Sizes:</label>
                  <div className="d-flex flex-wrap gap-2">
                    {product.sizes.map((size, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSizeChange(product._id, size)}
                        className={`btn size-btn ${selectedSize === size ? "active" : ""}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {selectedSize && (
                    <p className="mt-2 text-primary fw-semibold">
                      Selected Size: {selectedSize}
                    </p>
                  )}
                </div>
              )}

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div className="mb-4">
                  <label className="fw-bold d-block mb-2">Available Colors:</label>
                  <div className="d-flex flex-wrap gap-3">
                    {product.colors.map((c, idx) => (
                      <div key={idx} className="text-center">
                        <button
                          onClick={() => handleColorChange(product._id, c.name)}
                          className={`color-btn ${selectedColor === c.name ? "active" : ""}`}
                          style={{ background: c.name.toLowerCase() }}
                        ></button>
                        <div
                          className={`mt-1 small ${
                            selectedColor === c.name
                              ? "fw-bold text-primary"
                              : "text-muted"
                          }`}
                        >
                          {c.name}
                        </div>
                      </div>
                    ))}
                  </div>
                  {selectedColor && (
                    <p className="mt-2 text-primary fw-semibold">
                      Selected Color: {selectedColor}
                    </p>
                  )}
                </div>
              )}

              {/* Quantity Selector */}
              <div className="mb-4">
                <label className="fw-bold d-block mb-2">Quantity:</label>
                <div className="d-flex align-items-center gap-3">
                  <button
                    className="btn btn-outline-dark"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    –
                  </button>
                  <span className="fw-bold">{quantity}</span>
                  <button
                    className="btn btn-outline-dark"
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="d-flex gap-3 mt-4 flex-wrap">
                <button
                  className={`btn action-btn ${
                    isInCart(product._id, selectedSize) ? "btn-secondary" : "btn-primary"
                  } flex-grow-1`}
                  disabled={isInCart(product._id, selectedSize)}
                  onClick={(e) => handleCart(e, product._id)}
                >
                  <FaShoppingCart className="me-2" />
                  {isInCart(product._id, selectedSize)
                    ? "Already in Cart"
                    : "Add to Cart"}
                </button>
                <button
                  className="btn btn-success action-btn flex-grow-1"
                  onClick={() => handleBuy(product)}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products by Category */}
        {relatedByCategory.length > 0 && (
          <div className="mt-5">
            <h4 className="fw-bold mb-3">Related Products in {product.category?.name}</h4>
            <div className="row g-3">
              {relatedByCategory.map((rel) => (
                <div key={rel._id} className="col-md-3 col-6">
                  <Link
                    to={`/product/${rel._id}`}
                    className="text-decoration-none d-block h-100"
                  >
                    <div className="card related-card h-100 shadow-sm">
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{ height: "300px", background: "#f9f9f9" }}
                      >
                        <img
                          src={rel.image}
                          alt={rel.name}
                          style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Products by Brand */}
        {relatedByBrand.length > 0 && (
          <div className="mt-5">
            <h4 className="fw-bold mb-3">More from {product.brand}</h4>
            <div className="row g-3">
              {relatedByBrand.map((rel) => (
                <div key={rel._id} className="col-md-3 col-6">
                  <Link
                    to={`/product/${rel._id}`}
                    className="text-decoration-none d-block h-100"
                  >
                    <div className="card related-card h-100 shadow-sm">
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{ height: "300px", background: "#f9f9f9" }}
                      >
                        <img
                          src={rel.image}
                          alt={rel.name}
                          style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ProductCard;
