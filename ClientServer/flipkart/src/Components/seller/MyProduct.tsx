import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { myContext } from "../user/Context";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Modal,
  Form,
  InputGroup,
  ListGroup,
  Badge,
  Spinner,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

type Category = { _id: string; name: string };

type Product = {
  _id: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
  category: Category | "__new__";
  description: string;
  sizes: string[];
  colors: { name: string; quantity: number }[];
};

const MyProducts: React.FC = () => {
  const context = useContext(myContext);
  if (!context) throw new Error("MyProducts must be used within a MyContext.Provider");

  const { products, fetchProducts } = context;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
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

  const formatCategory = (name: string) =>
    name.trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  const deleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5000/api/seller/deleteProduct/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
      alert("Product deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete product");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryId = (category: Product["category"]) =>
    category === "__new__" ? "__new__" : category._id;

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={12}>
          <Card className="shadow-lg border-0 rounded-4">
            <Card.Header className="bg-dark text-white text-center rounded-top-4">
              <h4 className="mb-0">🛒 My Products</h4>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table striped bordered hover className="align-middle text-center mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Brand</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Category</th>
                      <th style={{ width: "200px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{ width: "60px", height: "60px", objectFit: "cover" }}
                            className="rounded"
                          />
                        </td>
                        <td>{p.name}</td>
                        <td>{p.brand}</td>
                        <td>₹{p.price}</td>
                        <td>{p.quantity}</td>
                        <td>
                          <Badge bg="info">{typeof p.category === "object" ? p.category.name : "N/A"}</Badge>
                        </td>
                        <td>
                          <Button
                            variant="info"
                            size="sm"
                            className="me-2"
                            onClick={() => {
                              const matchedCategory = categories.find(
                                (c) =>
                                  c._id ===
                                  (typeof p.category === "string" ? p.category : p.category?._id || "")
                              );
                              setSelectedProduct({
                                ...p,
                                category:
                                  matchedCategory || (typeof p.category === "object" ? p.category : "__new__"),
                              });
                            }}
                          >
                            View / Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => deleteProduct(p._id)}
                          >
                            {loading ? <Spinner animation="border" size="sm" /> : "Delete"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal for editing */}
      <Modal
        show={!!selectedProduct}
        onHide={() => setSelectedProduct(null)}
        size="lg"
        centered
        backdrop="static"
      >
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title>Edit Product</Modal.Title>
        </Modal.Header>
        {selectedProduct && (
          <Form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              try {
                let categoryId = "";

                if (selectedProduct.category === "__new__") {
                  if (!customCategoryName.trim()) return alert("Please enter a category name");
                  const formatted = formatCategory(customCategoryName);
                  const existing = categories.find(
                    (c) => c.name.toLowerCase() === formatted.toLowerCase()
                  );
                  if (existing) {
                    categoryId = existing._id;
                    setSelectedProduct({ ...selectedProduct, category: existing });
                  } else {
                    const res = await axios.post(
                      "http://localhost:5000/api/seller/createCategory",
                      { name: formatted },
                      { headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` } }
                    );
                    categoryId = res.data._id;
                    setCategories([...categories, res.data]);
                    setSelectedProduct({ ...selectedProduct, category: res.data });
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
                      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
                      "Content-Type": "application/json",
                    },
                  }
                );

                alert("Product updated successfully!");
                fetchProducts();
                setSelectedProduct(null);
                setCustomCategoryName("");
              } catch (err) {
                console.error("Update error:", err);
                alert("Failed to update product");
              } finally {
                setLoading(false);
              }
            }}
          >
            <Modal.Body>
              <Row className="mb-2">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      value={selectedProduct.name}
                      onChange={(e) =>
                        setSelectedProduct({ ...selectedProduct, name: e.target.value })
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Brand</Form.Label>
                    <Form.Control
                      value={selectedProduct.brand}
                      onChange={(e) =>
                        setSelectedProduct({ ...selectedProduct, brand: e.target.value })
                      }
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-2">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={selectedProduct.description}
                  onChange={(e) =>
                    setSelectedProduct({ ...selectedProduct, description: e.target.value })
                  }
                />
              </Form.Group>

              <Row className="mb-2">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Price (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      value={selectedProduct.price}
                      onChange={(e) =>
                        setSelectedProduct({ ...selectedProduct, price: Number(e.target.value) })
                      }
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Quantity</Form.Label>
                    <Form.Control
                      type="number"
                      value={selectedProduct.quantity}
                      onChange={(e) =>
                        setSelectedProduct({ ...selectedProduct, quantity: Number(e.target.value) })
                      }
                    />
                  </Form.Group>
                </Col>
              </Row>

              {/* Category */}
              <Form.Group className="mb-2">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={getCategoryId(selectedProduct.category)}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "__new__") {
                      setCustomCategoryName("");
                      setSelectedProduct({ ...selectedProduct, category: "__new__" });
                    } else {
                      const selectedCat = categories.find((c) => c._id === val);
                      if (selectedCat) setSelectedProduct({ ...selectedProduct, category: selectedCat });
                    }
                  }}
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                  <option value="__new__">Add New Category</option>
                </Form.Select>
                {selectedProduct.category === "__new__" && (
                  <Form.Control
                    className="mt-2"
                    placeholder="Enter new category"
                    value={customCategoryName}
                    onChange={(e) => setCustomCategoryName(e.target.value)}
                  />
                )}
              </Form.Group>

              {/* Sizes */}
              <Form.Group className="mb-2">
                <Form.Label>Sizes</Form.Label>
                <Form.Control
                  placeholder="Comma-separated (e.g. S,M,L)"
                  value={selectedProduct.sizes.join(",")}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      sizes: e.target.value.split(",").map((s) => s.trim()),
                    })
                  }
                />
              </Form.Group>

              {/* Colors */}
              <Form.Group>
                <Form.Label>Colors (≤ {selectedProduct.quantity})</Form.Label>
                <ListGroup>
                  {selectedProduct.colors.map((color, idx) => (
                    <ListGroup.Item key={idx} className="d-flex gap-2 align-items-center">
                      <Form.Control
                        placeholder="Color"
                        value={color.name}
                        onChange={(e) => {
                          const newColors = [...selectedProduct.colors];
                          newColors[idx].name = e.target.value;
                          setSelectedProduct({ ...selectedProduct, colors: newColors });
                        }}
                      />
                      <Form.Control
                        type="number"
                        placeholder="Qty"
                        style={{ width: "100px" }}
                        value={color.quantity}
                        onChange={(e) => {
                          const newQty = Number(e.target.value) || 0;
                          const otherQty = selectedProduct.colors.reduce(
                            (sum, c, i) => (i === idx ? sum : sum + c.quantity),
                            0
                          );
                          if (newQty + otherQty > selectedProduct.quantity) {
                            alert("Total color quantity exceeds overall quantity!");
                            return;
                          }
                          const newColors = [...selectedProduct.colors];
                          newColors[idx].quantity = newQty;
                          setSelectedProduct({ ...selectedProduct, colors: newColors });
                        }}
                      />
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          setSelectedProduct({
                            ...selectedProduct,
                            colors: selectedProduct.colors.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        ❌
                      </Button>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-2"
                  onClick={() =>
                    setSelectedProduct({
                      ...selectedProduct,
                      colors: [...selectedProduct.colors, { name: "", quantity: 0 }],
                    })
                  }
                >
                  ➕ Add Color
                </Button>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setSelectedProduct(null)}>
                Cancel
              </Button>
              <Button variant="success" type="submit" disabled={loading}>
                {loading ? <Spinner animation="border" size="sm" /> : "Save Changes"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </Container>
  );
};

export default MyProducts;
