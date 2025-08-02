import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { myContext } from '../user/Context';

type Category = { _id: string; name: string };

type Product = {
  _id: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
  category: Category | '__new__';
  description: string;
  sizes: string[];
  colors: { name: string; quantity: number }[];
};

const MyProducts: React.FC = () => {
  const context = useContext(myContext);
  if (!context) throw new Error('MyProducts must be used within a MyContext.Provider');

  const { products, fetchProducts } = context;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customCategoryName, setCustomCategoryName] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/product/getAllCategory");
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const deleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5000/api/seller/deleteProduct/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
      alert("Product deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete product");
    }
  };

  const formatCategory = (name: string) =>
    name.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  const getCategoryId = (category: Product['category']) =>
    category === '__new__' ? '__new__' : category._id;

  return (
    <div className="container mt-4">
      <h3>My Products</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Name</th><th>Price</th><th>Quantity</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>₹{p.price}</td>
              <td>{p.quantity}</td>
              <td>
                <button
                  className="btn btn-sm btn-info me-2"
                  onClick={() => {
                    const matchedCategory = categories.find(
                      c => c._id === (typeof p.category === 'string' ? p.category : p.category?._id || '')
                    );
                    setSelectedProduct({
                      ...p,
                      category: matchedCategory || (typeof p.category === 'object' ? p.category : '__new__'),
                    });
                  }}
                >
                  View More
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => deleteProduct(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedProduct && (
        <div className="modal d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Product - {selectedProduct.name}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedProduct(null)} />
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    let categoryId = '';

                    if (selectedProduct.category === '__new__') {
                      if (!customCategoryName.trim()) return alert("Please enter a category name");
                      const formatted = formatCategory(customCategoryName);
                      const existing = categories.find(c => c.name.toLowerCase() === formatted.toLowerCase());
                      if (existing) {
                        categoryId = existing._id;
                        setSelectedProduct({ ...selectedProduct, category: existing });
                      } else {
                        const res = await axios.post(
                          'http://localhost:5000/api/seller/createCategory',
                          { name: formatted },
                          {
                            headers: {
                              Authorization: `Bearer ${localStorage.getItem('authToken')}`,
                            },
                          }
                        );
                        const newCategory = res.data;
                        categoryId = newCategory._id;
                        setCategories([...categories, newCategory]);
                        setSelectedProduct({ ...selectedProduct, category: newCategory });
                      }
                    } else {
                      categoryId = selectedProduct.category._id;
                    }

                    const updatedProduct = {
                      name: selectedProduct.name,
                      brand: selectedProduct.brand,
                      price: selectedProduct.price,
                      quantity: selectedProduct.quantity,
                      description: selectedProduct.description,
                      sizes: selectedProduct.sizes,
                      colors: selectedProduct.colors,
                      category: categoryId,
                    };

                    await axios.put(
                      `http://localhost:5000/api/seller/updateProduct/${selectedProduct._id}`,
                      updatedProduct,
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
                          'Content-Type': 'application/json',
                        },
                      }
                    );

                    alert("Product updated!");
                    fetchProducts();
                    setSelectedProduct(null);
                    setCustomCategoryName('');
                  } catch (err) {
                    console.error("Update error:", err);
                    alert("Failed to update product");
                  }
                }}
              >
                <div className="modal-body">
                  <div className="mb-2"><label>Name</label>
                    <input className="form-control" value={selectedProduct.name}
                      onChange={(e) => setSelectedProduct({ ...selectedProduct, name: e.target.value })} />
                  </div>

                  <div className="mb-2"><label>Brand</label>
                    <input className="form-control" value={selectedProduct.brand}
                      onChange={(e) => setSelectedProduct({ ...selectedProduct, brand: e.target.value })} />
                  </div>

                  <div className="mb-2"><label>Description</label>
                    <textarea className="form-control" value={selectedProduct.description}
                      onChange={(e) => setSelectedProduct({ ...selectedProduct, description: e.target.value })} />
                  </div>

                  <div className="mb-2"><label>Price</label>
                    <input type="number" className="form-control" value={selectedProduct.price}
                      onChange={(e) => setSelectedProduct({ ...selectedProduct, price: Number(e.target.value) })} />
                  </div>

                  <div className="mb-2"><label>Quantity</label>
                    <input type="number" className="form-control" value={selectedProduct.quantity}
                      onChange={(e) => setSelectedProduct({ ...selectedProduct, quantity: Number(e.target.value) })} />
                  </div>

                  <div className="mb-2">
                    <label>Category</label>
                    <select
                      className="form-select"
                      value={getCategoryId(selectedProduct.category)}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__new__') {
                          setCustomCategoryName('');
                          setSelectedProduct({ ...selectedProduct, category: '__new__' });
                        } else {
                          const selectedCat = categories.find(c => c._id === val);
                          if (selectedCat) {
                            setSelectedProduct({ ...selectedProduct, category: selectedCat });
                          }
                        }
                      }}
                    >
                      <option value="">-- Select Category --</option>
                      {categories.map(cat => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                      <option value="__new__">Add New Category</option>
                    </select>
                  </div>

                  {selectedProduct.category === '__new__' && (
                    <div className="mb-2">
                      <input
                        className="form-control"
                        placeholder="Enter New Category Name"
                        value={customCategoryName}
                        onChange={(e) => setCustomCategoryName(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="mb-2"><label>Sizes (comma-separated)</label>
                    <input className="form-control"
                      value={selectedProduct.sizes.join(',')}
                      onChange={(e) =>
                        setSelectedProduct({
                          ...selectedProduct,
                          sizes: e.target.value.split(',').map(s => s.trim())
                        })
                      } />
                  </div>

                  <div className="mb-2"><label>Colors (Total ≤ {selectedProduct.quantity})</label>
                    {selectedProduct.colors.map((color, idx) => (
                      <div key={idx} className="d-flex align-items-center mb-1">
                        <input className="form-control me-2" value={color.name}
                          onChange={(e) => {
                            const newColors = [...selectedProduct.colors];
                            newColors[idx].name = e.target.value;
                            setSelectedProduct({ ...selectedProduct, colors: newColors });
                          }} />
                        <input type="number" className="form-control me-2" value={color.quantity}
                          onChange={(e) => {
                            const newQty = parseInt(e.target.value) || 0;
                            const otherQty = selectedProduct.colors.reduce((sum, c, i) => i === idx ? sum : sum + c.quantity, 0);
                            if (newQty + otherQty > selectedProduct.quantity) {
                              alert("Total color quantity exceeds overall quantity!");
                              return;
                            }
                            const newColors = [...selectedProduct.colors];
                            newColors[idx].quantity = newQty;
                            setSelectedProduct({ ...selectedProduct, colors: newColors });
                          }} />
                        <button type="button" className="btn btn-danger btn-sm"
                          onClick={() => {
                            const newColors = selectedProduct.colors.filter((_, i) => i !== idx);
                            setSelectedProduct({ ...selectedProduct, colors: newColors });
                          }}>❌</button>
                      </div>
                    ))}
                    <button type="button" className="btn btn-sm btn-primary mt-2"
                      onClick={() => setSelectedProduct({
                        ...selectedProduct,
                        colors: [...selectedProduct.colors, { name: "", quantity: 0 }]
                      })}>➕ Add Color</button>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setSelectedProduct(null)}>Cancel</button>
                  <button type="submit" className="btn btn-success">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProducts;
