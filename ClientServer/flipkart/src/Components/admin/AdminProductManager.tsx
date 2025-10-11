import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Navbar from '../commonForAll/Navbar';
import Footer from '../commonForAll/Footer';

type Product = {
  _id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category?: { _id: string; name: string };
  seller?: { _id: string; name?: string };
  colors?: { name: string; quantity: number }[];
  sizes?: string[];
};

const AdminProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [colorInput, setColorInput] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await axios.get<Product[]>('http://localhost:5000/api/product/getAllprd', {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      setProducts(res.data);
      console.log("Fetched products:", res.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/deleteProduct/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      alert('Product deleted');
      fetchProducts();
    } catch (err) {
      console.error('Delete failed', err);
      alert('Failed to delete product');
    }
  };

  const handleUpdate = async (product: Product) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/updateProduct/${product._id}`, product, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      alert("✅ Product updated!");
      setEditProduct(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to update");
    }
  };

  const openEditModal = (product: Product) => {
    setEditProduct(product);
    setColorInput(product.colors?.map(c => `${c.name}:${c.quantity}`).join(', ') || '');
  };

  return (
    <>
      <Navbar />
      <div className="container my-5">
        <h2>Admin Product Management</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Sizes</th>
                  <th>Colors</th>
                  <th>Seller</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product._id}>
                    <td><img src={product.image} alt={product.name} height="60" /></td>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>
                    <td>{product.category?.name || 'N/A'}</td>
                    <td>{product.sizes?.join(', ') || 'N/A'}</td>
                    <td>{product.colors?.map(c => `${c.name} (${c.quantity})`).join(', ') || 'N/A'}</td>
                    <td>
                      {product.seller?.name 
                        ? product.seller.name 
                        : product.seller?._id || 'N/A'}
                    </td>
                    <td>
                      <button className="btn btn-warning me-2" onClick={() => openEditModal(product)}>
                        <FaEdit /> Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(product._id)}>
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {editProduct && (
              <div className="modal d-block bg-dark bg-opacity-75" tabIndex={-1}>
                <div className="modal-dialog modal-lg">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Edit Product - {editProduct.name}</h5>
                      <button className="btn-close" onClick={() => setEditProduct(null)}></button>
                    </div>
                    <div className="modal-body row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Name</label>
                        <input value={editProduct.name} onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })} className="form-control" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Price</label>
                        <input type="number" value={editProduct.price} onChange={(e) => setEditProduct({ ...editProduct, price: Number(e.target.value) })} className="form-control" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Image URL</label>
                        <input value={editProduct.image} onChange={(e) => setEditProduct({ ...editProduct, image: e.target.value })} className="form-control" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Category Name</label>
                        <input
                          value={editProduct.category?.name || ''}
                          onChange={(e) => {
                            setEditProduct({
                              ...editProduct,
                              category: { _id: editProduct.category?._id || '', name: e.target.value }
                            });
                          }}
                          className="form-control"
                        />
                      </div>
                      <div className="col-md-12">
                        <label className="form-label">Description</label>
                        <textarea value={editProduct.description} onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })} className="form-control" rows={3} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Sizes (comma separated)</label>
                        <input value={editProduct.sizes?.join(', ') || ''} onChange={(e) => setEditProduct({ ...editProduct, sizes: e.target.value.split(',').map(s => s.trim()) })} className="form-control" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Colors (name:quantity, e.g. red:10, blue:5)</label>
                        <input
                          value={colorInput}
                          onChange={(e) => {
                            const inputValue = e.target.value;
                            setColorInput(inputValue);
                            const parsedColors = inputValue
                              .split(',')
                              .map(pair => pair.trim())
                              .filter(pair => pair.includes(':'))
                              .map(pair => {
                                const [name, qty] = pair.split(':').map(x => x.trim());
                                return { name, quantity: Number(qty) };
                              })
                              .filter(c => c.name && !isNaN(c.quantity));
                            setEditProduct(prev => prev ? { ...prev, colors: parsedColors } : null);
                          }}
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button className="btn btn-secondary" onClick={() => setEditProduct(null)}>Cancel</button>
                      <button className="btn btn-success" onClick={() => handleUpdate(editProduct)}>Save Changes</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default AdminProductManager;
