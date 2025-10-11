import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";

type Message = {
  _id: string;
  subject: string;
  message: string;
  reply?: string;
  status?: string;
  createdAt?: string;
};

const ContactUs: React.FC = () => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [myMessages, setMyMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("authToken");

  const fetchMyMessages = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/contact/myMessages", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyMessages(res.data);
    } catch (err) {
      console.error("Failed to fetch messages", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) {
      alert("Please fill in both fields.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/contact/sendMessage",
        { subject, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Message sent successfully!");
      setSubject("");
      setMessage("");
      fetchMyMessages();
    } catch (err) {
      console.error("Failed to send message", err);
      alert("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyMessages();
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container py-5 flex-grow-1">
        <h2 className="fw-bold text-center mb-4">Contact Us</h2>

        <form
          onSubmit={handleSubmit}
          className="p-4 shadow-sm rounded bg-light"
          style={{ maxWidth: "600px", margin: "0 auto" }}
        >
          <div className="mb-3">
            <label className="form-label fw-semibold">Subject</label>
            <input
              type="text"
              className="form-control"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Message</label>
            <textarea
              className="form-control"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            ></textarea>
          </div>
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>

        <div className="mt-5">
          <h4 className="fw-bold mb-3">My Messages</h4>
          {myMessages.length === 0 ? (
            <p className="text-muted">You haven’t sent any messages yet.</p>
          ) : (
            <div className="list-group">
              {myMessages.map((msg) => (
                <div
                  key={msg._id}
                  className="list-group-item shadow-sm mb-3 rounded"
                >
                  <h6 className="fw-bold">{msg.subject}</h6>
                  <p>{msg.message}</p>
                  <p className="small text-muted mb-1">
                    Status:{" "}
                    <span
                      className={
                        msg.status === "replied"
                          ? "text-success fw-bold"
                          : "text-warning fw-bold"
                      }
                    >
                      {msg.status || "Pending"}
                    </span>
                  </p>
                  {msg.reply && (
                    <div className="border-top pt-2">
                      <strong>Admin Reply:</strong>
                      <p className="mb-0">{msg.reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactUs;
