import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';
import './Home.css';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';
import { Link } from 'react-router-dom';
import { FaRegHeart } from 'react-icons/fa';
import { log } from 'console';
import FilterSidebar from '../commonForAll/FilterSidebar';
import ImageCarousel from '../commonForAll/ImageCarousel';

type Product = {
  _id: string;
  name: string;
  price: number;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    category: {
      _id: string;
      name: string;
    };
  };
  addedAt: string;
  image: string;
  category: {
    _id: string;
    name: string;
  };
  sizes?: string[];
};
const sampleImages = [
  'https://img.freepik.com/free-vector/fashion-template-design_23-2150368863.jpg?semt=ais_items_boosted&w=740',
  'https://picsum.photos/id/1015/600/400',
  'https://picsum.photos/id/1016/600/400',
  'https://picsum.photos/id/1011/600/400',
  'https://picsum.photos/id/1020/600/400',
  'https://picsum.photos/id/1024/600/400',
];
type Category = {
  _id: string;
  name: string;
};


const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<{ [productId: string]: string }>
    ({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(300000);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  // const [priceLimit, setPriceLimit] = useState<number>(300000);


  const token = localStorage.getItem('authToken');



  const fetchCategories = async () => {
    try {
      const res = await axios.get<Category[]>('http://localhost:5000/api/product/getAllCategory');
      setCategories(res.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get<Product[]>('http://localhost:5000/api/product/getallprd', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
      console.log("hhhh", res.data);

    } catch (error) {
      console.error('Error fetching products', error);
    }
  };
  useEffect(() => {
    fetchProducts();
    fetchWishlist();
    fetchCategories();
  }, []);







  // })
  // const filteredProducts = products.filter((product) => {  
  //   const categoryMatch =
  //     !selectedCategory || product?.category?.name?.toLowerCase() === selectedCategory.toLowerCase();
  //   const priceMatch = product.price <= priceLimit;
  //   return categoryMatch && priceMatch;
  // });
  const filteredProducts = products.filter((product) => {
    const categoryName = product?.category?.name?.toLowerCase().trim();
    const selectedCategoryNormalized = selectedCategory.toLowerCase().trim();

    const categoryMatch =
      !selectedCategory || categoryName === selectedCategoryNormalized;

    const priceMatch = product.price >= minPrice && product.price <= maxPrice;

    return categoryMatch && priceMatch;
  });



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
      const wishlistIds = res.data.wishlist.map(item => item.product._id);
      // console.log("nh",wishlistIds);
      // console.log('Wishlist API result:', res.data.wishlist);

      setWishlist(wishlistIds);
    } catch (err) {
      console.error('Error fetching wishlist', err);
    }
  };


  const handleSizeChange = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const isInWishlist = (productId: string) => {
    return wishlist.includes(productId);
  };


  const handleAddToCart = async (
    e: React.MouseEvent,
    productId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const selectedSize = selectedSizes[productId] || '';
    const quantity = 1;

    const product = products.find(p => p._id === productId);
    if (product?.sizes?.length && !selectedSize) {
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
    } catch (err) {
      console.error('Cart error:', err);
      alert('Failed to add to cart.');
    }
  };


  const handleToggleWishlist = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const alreadyIn = isInWishlist(productId);

    try {
      await axios.put(
        `http://localhost:5000/api/users/wishlist/${productId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setWishlist(prev =>
        alreadyIn ? prev.filter(id => id !== productId) : [...prev, productId]
      );

      alert(alreadyIn ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (err) {
      console.error('Wishlist error:', err);
      alert('Failed to update wishlist.');
    }
  };


  return (
    <>
      <Navbar />
      <div className="container-fluid px-4 mt-3">
  {/* First row: Filter + Carousel */}
  <div className="row mb-4">
    {/* Sidebar - 25% */}
    <div className="col-md-3">
      <FilterSidebar
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        minPrice={minPrice}
        setMinPrice={setMinPrice}
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        categories={categories}
      />
    </div>

    {/* Carousel - 75% */}
    <div className="col-md-9">
      <ImageCarousel images={sampleImages} />
    </div>
  </div>

  {/* Second row: Products */}
  <div className="row justify-content-center">
    <div className="col-12">
      <h2 className="text-center mb-4">All Products</h2>
    </div>

    {filteredProducts.map(product => (
      <div key={product._id} className="col-lg-3 col-md-6 col-sm-6 mb-4 d-flex justify-content-center">
         <div className="card product-card" style={{ width: '100%', maxWidth: '300px' }}>
          <Link to={`/product/${product._id}`} className="text-decoration-none">
            <img
              src={product.image}
              alt={product.name}
              className="card-img-top"
            />
          </Link>

          <button
            className="wishlist-icon btn"
            style={{ fontSize: '1.6rem' }}
            onClick={(e) => handleToggleWishlist(e, product._id)}
          >
            {isInWishlist(product._id) ? (
              <FaHeart className="text-danger" />
            ) : (
              <FaRegHeart className="text-muted" />
            )}
          </button>

          <div className="card-body">
            <h5 className="card-title">{product.name}</h5>
            <p className="card-text text-success">₹{product.price}</p>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>
      <Footer />
    </>
  );
};

export default Home;
