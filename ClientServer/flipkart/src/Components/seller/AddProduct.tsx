  import React, {  useContext, useEffect, useState } from 'react';
  import axios from 'axios';
import { ContextType, myContext } from '../user/Context';
  const AddProduct: React.FC = () => {
    const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
    const [customCategoryName, setCustomCategoryName] = useState('');

const formatCategory = (name: string) => {
  return name.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); 
};

    const context = useContext(myContext);
     if (!context) {
    
    throw new Error('AddProduct must be used within a MyContextType Provider');
  }
     const { fetchProducts } = context as ContextType;
    const [form, setForm] = useState({
      name: '',
      brand: '',
      price: '',
      quantity: '',
      image: '',
      category: '',
      description: '',
      sizes: [] as string[],
      colors: [] as { name: string; quantity: number }[],
      newColor: '',
      newColorQty: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };
useEffect(()=>{
    fetchProducts();
},[]);
useEffect(() => {
  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/product/getAllCategory');
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  fetchCategories();
  fetchProducts(); 
}, []);

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    let categoryId = '';

    if (form.category === '__new__') {
      if (!customCategoryName.trim()) {
        return alert("Please enter a category name");
      }

      const formattedCategoryName = formatCategory(customCategoryName.trim());

      const existing = categories.find(
        (cat) => cat.name.toLowerCase() === formattedCategoryName.toLowerCase()
      );

      if (existing) {
        categoryId = existing._id;
      } else {
        const newCatRes = await axios.post(
          'http://localhost:5000/api/product/createCategory',
          { name: formattedCategoryName },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            },
          }
        );
        categoryId = newCatRes.data._id; 
      }
    } else {
      categoryId = form.category;
    }

    const productData = {
      name: form.name,
      brand: form.brand,
      price: Number(form.price),
      quantity: Number(form.quantity),
      image: form.image,
      category: categoryId,
      description: form.description,
      sizes: form.sizes,
      colors: form.colors,
    };

    const res = await axios.post(
      'http://localhost:5000/api/seller/createProduct',
      productData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );

    console.log('Product added:', res.data);
    alert('Product added successfully');

    setForm({
      name: '',
      brand: '',
      price: '',
      quantity: '',
      image: '',
      category: '',
      description: '',
      sizes: [],
      colors: [],
      newColor: '',
      newColorQty: '',
    });
    setCustomCategoryName('');

    fetchProducts();
  } catch (err) {
    console.error('Error adding product:', err);
    alert('Failed to add product');
  }
};

    return (
      <div className="container mt-4">
        <h3>Add Product</h3>
        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} className="form-control mb-2" required />
          <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} className="form-control mb-2" required />
          <input name="price" placeholder="Price" type="number" value={form.price} onChange={handleChange} className="form-control mb-2" required />
          <input name="quantity" placeholder="Total Quantity" type="number" value={form.quantity} onChange={handleChange} className="form-control mb-2" required />
          <input name="image" placeholder="Image URL" value={form.image} onChange={handleChange} className="form-control mb-2" required />
         <label>Category:</label>
<select
  name="category"
  value={form.category === '__new__' ? '__new__' : form.category}
  onChange={(e) => {
    if (e.target.value === '__new__') {
      setForm({ ...form, category: '__new__' });
    } else {
      setForm({ ...form, category: e.target.value });
    }
  }}
  className="form-select mb-2"
>
  <option value="">-- Select Category --</option>
  {categories.map((cat) => (
    <option key={cat._id} value={cat._id}>
      {formatCategory(cat.name)}
    </option>
  ))}
  <option value="__new__">+ Add New Category</option>
</select>

{form.category === '__new__' && (
  <input
    type="text"
    placeholder="Enter New Category Name"
    value={customCategoryName}
    onChange={(e) => setCustomCategoryName(e.target.value)}
    className="form-control mb-2"
  />
)}



          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className="form-control mb-3" required />

          {/* Size selector */}
          <label>Select Sizes (if applicable):</label>
          <div className="mb-3">
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
              <label key={size} className="me-3">
                <input
                  type="checkbox"
                  value={size}
                  checked={form.sizes.includes(size)}
                  onChange={() => {
                    const updatedSizes = form.sizes.includes(size)
                      ? form.sizes.filter((s) => s !== size)
                      : [...form.sizes, size];
                    setForm({ ...form, sizes: updatedSizes });
                  }}
                />{' '}
                {size}
              </label>
            ))}
          </div>

          {/* Color + quantity inputs */}
          <label>Add Colors (total can't exceed Quantity):</label>
          <div className="d-flex mb-2 gap-2">
            <input
              type="text"
              placeholder="Color Name"
              value={form.newColor}
              onChange={(e) => setForm({ ...form, newColor: e.target.value })}
              className="form-control"
            />
            <input
              type="number"
              placeholder="Qty"
              value={form.newColorQty}
              onChange={(e) => setForm({ ...form, newColorQty: e.target.value })}
              className="form-control"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                const totalColorQty = form.colors.reduce((sum, c) => sum + c.quantity, 0);
                const newQty = Number(form.newColorQty);

                if (!form.newColor || !newQty) return alert("Enter valid color and quantity");

                if (totalColorQty + newQty > Number(form.quantity)) {
                  return alert("Total color quantity exceeds total product quantity");
                }

                const newColorEntry = {
                  name: form.newColor,
                  quantity: newQty,
                };

                setForm({
                  ...form,
                  colors: [...form.colors, newColorEntry],
                  newColor: '',
                  newColorQty: '',
                });
              }}
            >
              Add
            </button>
          </div>

          {/* Editable color list */}
          <ul className="mb-3 list-group">
            {form.colors.map((c, idx) => (
              <li key={idx} className="list-group-item d-flex align-items-center justify-content-between">
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => {
                      const updatedColors = [...form.colors];
                      updatedColors[idx].name = e.target.value;
                      setForm({ ...form, colors: updatedColors });
                    }}
                    className="form-control"
                    style={{ width: "120px" }}
                  />
                  <input
                    type="number"
                    value={c.quantity}
                    onChange={(e) => {
                      const newQty = Number(e.target.value);
                      const otherQty = form.colors.reduce((sum, col, i) => i === idx ? sum : sum + col.quantity, 0);
                      if (newQty + otherQty > Number(form.quantity)) {
                        return alert("Total color quantity exceeds total product quantity");
                      }
                      const updatedColors = [...form.colors];
                      updatedColors[idx].quantity = newQty;
                      setForm({ ...form, colors: updatedColors });
                    }}
                    className="form-control"
                    style={{ width: "80px" }}
                  />
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    const updatedColors = form.colors.filter((_, i) => i !== idx);
                    setForm({ ...form, colors: updatedColors });
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary">Add Product</button>
        </form>
      </div>
    );
  };

  export default AddProduct;
