import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ContextType, myContext } from "../user/Context";
import {
  Card,
  Container,
  Row,
  Col,
  Form,
  Button,
  Badge,
  InputGroup,
  ListGroup,
  Spinner,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const AddProduct: React.FC = () => {
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [customCategoryName, setCustomCategoryName] = useState("");

  const context = useContext(myContext);
  if (!context) throw new Error("AddProduct must be used within a MyContext.Provider");
  const { fetchProducts } = context as ContextType;

  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
    quantity: "",
    image: "",
    category: "",
    description: "",
    sizes: [] as string[],
    colors: [] as { name: string; quantity: number }[],
    newColor: "",
    newColorQty: "",
  });

  const formatCategory = (name: string) =>
    name.trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  const [loading, setLoading] = useState(false);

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
    fetchProducts();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let categoryId = "";

      if (form.category === "__new__") {
        if (!customCategoryName.trim()) return alert("Please enter a category name");

        const formatted = formatCategory(customCategoryName.trim());
        const existing = categories.find((cat) => cat.name.toLowerCase() === formatted.toLowerCase());

        if (existing) {
          categoryId = existing._id;
        } else {
          const newCatRes = await axios.post(
            "http://localhost:5000/api/seller/createCategory",
            { name: formatted },
            { headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` } }
          );
          categoryId = newCatRes.data._id;
          setCategories([...categories, newCatRes.data]);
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

      await axios.post("http://localhost:5000/api/seller/createProduct", productData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });

      alert("✅ Product added successfully!");
      setForm({
        name: "",
        brand: "",
        price: "",
        quantity: "",
        image: "",
        category: "",
        description: "",
        sizes: [],
        colors: [],
        newColor: "",
        newColorQty: "",
      });
      setCustomCategoryName("");
      fetchProducts();
    } catch (err) {
      console.error("Error adding product:", err);
      alert("❌ Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={10}>
          <Card className="shadow-lg border-0 rounded-4">
            <Card.Header className="bg-dark text-white text-center rounded-top-4">
              <h3 className="mb-0">➕ Add New Product</h3>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                {/* Product Info */}
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Product Name</Form.Label>
                      <Form.Control
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Brand</Form.Label>
                      <Form.Control
                        name="brand"
                        value={form.brand}
                        onChange={handleChange}
                        placeholder="Brand name"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price (₹)</Form.Label>
                      <Form.Control
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Total Quantity</Form.Label>
                      <Form.Control
                        name="quantity"
                        type="number"
                        value={form.quantity}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Image URL</Form.Label>
                  <Form.Control
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="Paste image URL"
                    required
                  />
                </Form.Group>

                {/* Category */}
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {formatCategory(cat.name)}
                      </option>
                    ))}
                    <option value="__new__">+ Add New Category</option>
                  </Form.Select>
                  {form.category === "__new__" && (
                    <Form.Control
                      className="mt-2"
                      placeholder="Enter New Category Name"
                      value={customCategoryName}
                      onChange={(e) => setCustomCategoryName(e.target.value)}
                    />
                  )}
                </Form.Group>

                {/* Description */}
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    required
                  />
                </Form.Group>

                {/* Sizes */}
                <Form.Group className="mb-3">
                  <Form.Label>Available Sizes</Form.Label>
                  <div className="d-flex flex-wrap gap-2">
                    {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                      <Form.Check
                        key={size}
                        inline
                        label={size}
                        type="checkbox"
                        checked={form.sizes.includes(size)}
                        onChange={() => {
                          const updated = form.sizes.includes(size)
                            ? form.sizes.filter((s) => s !== size)
                            : [...form.sizes, size];
                          setForm({ ...form, sizes: updated });
                        }}
                      />
                    ))}
                  </div>
                </Form.Group>

                {/* Colors */}
                <Form.Group className="mb-3">
                  <Form.Label>Colors (≤ Quantity)</Form.Label>
                  <InputGroup className="mb-2">
                    <Form.Control
                      placeholder="Color Name"
                      value={form.newColor}
                      onChange={(e) => setForm({ ...form, newColor: e.target.value })}
                    />
                    <Form.Control
                      placeholder="Qty"
                      type="number"
                      value={form.newColorQty}
                      onChange={(e) => setForm({ ...form, newColorQty: e.target.value })}
                      style={{ width: "120px" }}
                    />
                    <Button
                      variant="outline-primary"
                      onClick={() => {
                        const totalQty = form.colors.reduce((sum, c) => sum + c.quantity, 0);
                        const newQty = Number(form.newColorQty);
                        if (!form.newColor || !newQty) return alert("Enter valid color and quantity");
                        if (totalQty + newQty > Number(form.quantity))
                          return alert("Total color quantity exceeds overall quantity");
                        setForm({
                          ...form,
                          colors: [...form.colors, { name: form.newColor, quantity: newQty }],
                          newColor: "",
                          newColorQty: "",
                        });
                      }}
                    >
                      Add
                    </Button>
                  </InputGroup>

                  <ListGroup>
                    {form.colors.map((c, idx) => (
                      <ListGroup.Item key={idx} className="d-flex justify-content-between align-items-center">
                        <div className="d-flex gap-2">
                          <Form.Control
                            type="text"
                            value={c.name}
                            style={{ width: "120px" }}
                            onChange={(e) => {
                              const updated = [...form.colors];
                              updated[idx].name = e.target.value;
                              setForm({ ...form, colors: updated });
                            }}
                          />
                          <Form.Control
                            type="number"
                            value={c.quantity}
                            style={{ width: "100px" }}
                            onChange={(e) => {
                              const newQty = Number(e.target.value);
                              const otherQty = form.colors.reduce(
                                (sum, col, i) => (i === idx ? sum : sum + col.quantity),
                                0
                              );
                              if (newQty + otherQty > Number(form.quantity)) {
                                return alert("Total color quantity exceeds overall quantity");
                              }
                              const updated = [...form.colors];
                              updated[idx].quantity = newQty;
                              setForm({ ...form, colors: updated });
                            }}
                          />
                        </div>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setForm({ ...form, colors: form.colors.filter((_, i) => i !== idx) })}
                        >
                          ❌
                        </Button>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Form.Group>

                {/* Submit */}
                <Button variant="success" type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "➕ Add Product"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AddProduct;
