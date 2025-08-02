import React, { useContext, useEffect, useState } from 'react';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import { error } from 'console';
import { myContext } from './Context';
import { useNavigate } from 'react-router-dom';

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
};


const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [addedToCart, setAddedToCart] = useState(false);
  // const [wishlist, setWishlist] = useState<string[]>([]);
  const context = useContext(myContext);
  // const cartItems = context?.items || [];
  const cartItems = context?.items || [];
  const fetchCart = context?.fetchCart || (() => { });
  const isInCart = (productId: string, size: string): boolean => {
    return cartItems.some(item =>
      item.product._id === productId && item.size === size
    );
  // };
  // const isInWishlist = (productId: string) => {
  //   return wishlist.includes(productId);
  // };
   const { wishlist } = useContext(myContext);

  const isInWishlist = (productId: string) => wishlist.includes(productId);
  // const handleToggleWishlist = async (e: React.MouseEvent, productId: string) => {
  //   e.preventDefault();
  //   e.stopPropagation();

  //   const alreadyIn = isInWishlist(productId);

  //   try {
  //     await axios.put(
  //       `http://localhost:5000/api/users/wishlist/${productId}`,
  //       {},
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );

  //     setWishlist(prev =>
  //       alreadyIn ? prev.filter(id => id !== productId) : [...prev, productId]
  //     );

  //     alert(alreadyIn ? 'Removed from wishlist' : 'Added to wishlist');
  //   } catch (err) {
  //     console.error('Wishlist error:', err);
  //     alert('Failed to update wishlist.');
  //   }
  // };
const handleToggleWishlist = async (productId: string) => {
  const alreadyIn = isInWishlist(productId);

  try {
    await axios.put(
      `http://localhost:5000/api/users/wishlist/${productId}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setWishlist((prev: string[]) =>
      alreadyIn ? prev.filter(id => id !== productId) : [...prev, productId]
    );

    alert(alreadyIn ? 'Removed from wishlist' : 'Added to wishlist');
  } catch (err) {
    console.error('Wishlist error:', err);
    alert('Failed to update wishlist.');
  }
};

  const handleBuy=(product:Product)=>{
    const selectedSize=selectedSizes[product._id];

    if((product.sizes?.length??0)>0 && !selectedSize){
      alert("PLease select a size Before Buy");
      return;
    }
    const orderItem={
      _id:product._id,
      name:product.name,
      price:product.price,
      image:product.image,
      sizes:selectedSize,
      quantity:1,
    };

    const userData=JSON.parse(localStorage.getItem('user')||'{}');
console.log("fff",userData);
    navigate("/OrderProcess",{
      state:{
        items:[orderItem],
        user:userData,
      },
    });

  };
  useEffect(() => {
    if (!id) return;
    setLoading(true);

    axios
      .get<Product>(`http://localhost:5000/api/product/getProductById/${id}`)
      .then(res => {
        setProduct(res.data);
        fetchCart();
        fetchWishlist();
      })
      .catch(err => {
        console.error('Failed to fetch product:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);


  const token = localStorage.getItem('authToken');
  const [selectedSizes, setSelectedSizes] = useState<{ [productId: string]: string }>({});

  const handleSizeChange = (productId:
    string, size: string
  ) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const fetchWishlist = async () => {
    try {
      const res = await axios.get<{ wishlist: Product[] }>(
        'http://localhost:5000/api/users/getWishlist',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const wishlistIds = res.data.wishlist.map(item => item._id);


      setWishlist(wishlistIds);
    } catch (err) {
      console.error('Error fetching wishlist', err);
    }
  };

  const handleCart = async (
    e: React.MouseEvent,
    productId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const selectedSize = selectedSizes[productId] || '';
    const quantity = 1;

    if ((product as any)?.sizes?.length && !selectedSize) {
      alert('Please select a size');
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/users/cart/add/${productId}`,
        {
          productId,
          size: selectedSize,
          quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert('Added to cart!');
      // ✅ Redirect directly to cart page
      navigate('/cart');

    } catch (err) {
      console.error('Cart error', err);
      alert('Failed to add to cart');
    }
  };



  if (loading) return <p className="text-center my-5">Loading product…</p>;
  if (!product) return <p className="text-center my-5">Product not found.</p>;
  const selectedSize = selectedSizes[product._id] || '';
  return (
    <>
      <Navbar />
      <div className="d-flex flex-column min-vh-100">
        <div className="container flex-grow-1 py-4">

          <div className="mb-4 d-flex justify-content-center">
            <div
              className="position-relative"
              style={{
                display: 'inline-block',
                maxHeight: '400px',
              }}
            >
              {/* Image in natural size, not stretched */}
              <img
                src={product.image}
                alt={product.name}
                style={{
                  height: 'auto',
                  width: 'auto',
                  maxHeight: '400px',
                  maxWidth: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />

              {/* Wishlist Button on top-right of the image */}
              {/* <button
                className="btn position-absolute"
                style={{
                  top: '10px',
                  right: '10px',
                  fontSize: '1.5rem',
                  background: 'rgba(255, 255, 255, 0.7)',
                  borderRadius: '50%',
                }}
                onClick={(e) => handleToggleWishlist(e, product._id)}
              >
                {isInWishlist(product._id) ? (
                  <FaHeart className="text-danger" />
                ) : (
                  <FaRegHeart className="text-dark" />
                )}
              </button> */}
       <button
  className="wishlist-icon btn"
  style={{ fontSize: '1.6rem' }}
  onClick={() => handleToggleWishlist(product._id)}
>
  {isInWishlist(product._id) ? (
    <FaHeart className="text-danger" />
  ) : (
    <FaRegHeart className="text-muted" />
  )}
</button>

            </div>


          </div>

 <h3 className="fw-bold">{product.name}</h3>
    <p className="text-muted">Brand: {product.brand}</p>
    <p className="fs-5 fw-semibold">Price: ₹{product.price}</p>
    <p className="mb-2">{product.description}</p>
    <p>
      <strong>Rating:</strong> {product.rating} ⭐ ({product.numReviews} reviews)
    </p>

          {product && (
            <>
              {(product as any)?.sizes?.length > 0 && (
                <div className="mb-3 d-flex flex-column align-items-center">
                  <label>Select Size:</label>
                  <select
                    className="form-select w-auto"
                    value={selectedSizes[product._id] || ''}
                    onChange={(e) => handleSizeChange(product._id, e.target.value)}
                  >
                    <option value="">Choose size</option>
                    {(product as any)?.sizes?.map((size: string, idx: number) => (
                      <option key={idx} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Get selected size safely */}
              {(() => {
                const selectedSize = selectedSizes[product._id] || '';

                return (
                  <>
                    <button
                      className={`btn ${isInCart(product._id, selectedSize) ? 'btn-secondary' : 'btn-primary'}`}
                      disabled={isInCart(product._id, selectedSize)}
                      onClick={(e) => handleCart(e, product._id)}
                    >
                      <FaShoppingCart className="me-1" />
                      {isInCart(product._id, selectedSize) ? 'Already in Cart' : 'Add to Cart'}
                    </button>


                    {/* cart */}
                    {isInCart(product._id, selectedSize) && (
                      <button className="btn btn-success mt-2 ms-3"
                        onClick={() => navigate('/cart')}>
                        Go to Cart
                      </button>

                    )}

                  </>
                );
              })()}
<button
  className="btn btn-primary ms-3"
  onClick={() => handleBuy(product)}
>
  <i className="bi bi-bag-check-fill me-2"></i> Buy Now
</button>

            </>
          )}

        </div>
        {/* </div> */}
        <Footer />
      </div>
    </>
  );
};

export default ProductPage;
