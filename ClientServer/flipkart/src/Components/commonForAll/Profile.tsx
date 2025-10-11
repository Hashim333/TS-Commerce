import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { Container, Row, Col, ListGroup, Card, Badge, Button, Form } from "react-bootstrap";

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(response.data);
        setFormData({
          name: response.data.username || "",
          phone: response.data.savedAddresses?.[0]?.phone?.toString() || "",
        });
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.put(
        "http://localhost:5000/api/users/profile/update",
        {
          name: formData.name,
          phone: formData.phone,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile(response.data);
      setEditMode(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const isAdmin = profile?.role === "admin";

  return (
    <>
      <Navbar />
      <Container fluid className="py-4">
        <Row>
          {/* ✅ Sidebar (Hidden for Admin) */}
          {!isAdmin && (
            <Col md={3} className="bg-light vh-100 p-3 shadow-sm">
              <h4 className="mb-3 fw-bold">Profile Menu</h4>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <Link to="/orders">Orders</Link>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Link to="/my-products">My Products</Link>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Link to="/contactus">Contact</Link>
                </ListGroup.Item>
              </ListGroup>
            </Col>
          )}

          {/* ✅ Main Profile Section */}
          <Col md={isAdmin ? 12 : 9} className="p-4">
            <Card className="shadow-lg border-0 rounded-4">
              <Card.Body className="p-4">
                <h2 className="fw-bold text-primary mb-4">👤 Profile Information</h2>

                {profile ? (
                  <>
                    {!editMode ? (
                      <Row className="g-4">
                        <Col md={6}>
                          <Card className="border-0 shadow-sm h-100">
                            <Card.Body>
                              <h5 className="fw-bold text-secondary">Personal Details</h5>
                              <hr />
                              <p>
                                <strong>Name:</strong> {profile.username}
                              </p>
                              <p>
                                <strong>Email:</strong> {profile.email}
                              </p>
                              <p>
                                <strong>Phone:</strong>{" "}
                                {profile.savedAddresses?.[0]?.phone || (
                                  <em>Not Provided</em>
                                )}
                              </p>
                            </Card.Body>
                          </Card>
                        </Col>
                        <Col md={6}>
                          <Card className="border-0 shadow-sm h-100">
                            <Card.Body>
                              <h5 className="fw-bold text-secondary">Account Details</h5>
                              <hr />
                              <p>
                                <strong>Role:</strong>{" "}
                                <Badge
                                  bg={
                                    profile.role === "admin"
                                      ? "danger"
                                      : profile.role === "seller"
                                      ? "info"
                                      : "success"
                                  }
                                >
                                  {profile.role}
                                </Badge>
                              </p>
                              <p>
                                <strong>Joined:</strong>{" "}
                                {new Date(profile.createdAt).toLocaleDateString()}
                              </p>
                              <p>
                                <strong>Status:</strong>{" "}
                                <Badge bg="success">Active</Badge>
                              </p>
                            </Card.Body>
                          </Card>
                        </Col>
                      </Row>
                    ) : (
                      <Form onSubmit={handleUpdate}>
                        <Form.Group className="mb-3">
                          <Form.Label>Name</Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                          />
                        </Form.Group>
                        <Form.Group className="mb-3">
                          <Form.Label>Phone</Form.Label>
                          <Form.Control
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </Form.Group>
                        <Button type="submit" variant="success">
                          Save Changes
                        </Button>{" "}
                        <Button
                          variant="secondary"
                          onClick={() => setEditMode(false)}
                        >
                          Cancel
                        </Button>
                      </Form>
                    )}

                    <div className="mt-3">
                      {!editMode && (
                        <Button variant="primary" onClick={() => setEditMode(true)}>
                          Update Profile
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <p>Loading profile...</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
      <Footer />
    </>
  );
};

export default Profile;
