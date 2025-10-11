import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";

type Message = {
  _id: string;
  user?: { name: string; email: string };
  subject: string;
  message: string;
  reply?: string;
  status?: string;
};

const AdminMessages: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const token = localStorage.getItem("authToken");

  const fetchMessages = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/contact/vieAllMessage", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to fetch messages", err);
    }
  };

  const handleReply = async (id: string) => {
    const reply = replyText[id];
    if (!reply) return alert("Please write a reply before sending.");

    try {
      await axios.put(
        `http://localhost:5000/api/contact/${id}/reply`,
        { reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Reply sent successfully!");
      setReplyText((prev) => ({ ...prev, [id]: "" }));
      fetchMessages();
    } catch (err) {
      console.error("Reply failed", err);
      alert("Failed to send reply");
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container py-5 flex-grow-1">
        <h2 className="fw-bold text-center mb-4">Admin Message Center</h2>
        {messages.length === 0 ? (
          <p className="text-muted text-center">No messages yet.</p>
        ) : (
          <div className="list-group">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className="list-group-item shadow-sm mb-3 rounded"
              >
                <h6 className="fw-bold">{msg.subject}</h6>
                <p>{msg.message}</p>
                <p className="small text-muted mb-1">
                  From: {msg.user?.name || "Unknown"} ({msg.user?.email || "No email"})
                </p>
                <p
                  className={`fw-semibold ${
                    msg.status === "replied" ? "text-success" : "text-warning"
                  }`}
                >
                  Status: {msg.status || "Pending"}
                </p>

                {msg.reply ? (
                  <div className="border-top pt-2">
                    <strong>Replied:</strong>
                    <p>{msg.reply}</p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <textarea
                      className="form-control mb-2"
                      rows={2}
                      placeholder="Type reply..."
                      value={replyText[msg._id] || ""}
                      onChange={(e) =>
                        setReplyText({ ...replyText, [msg._id]: e.target.value })
                      }
                    ></textarea>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleReply(msg._id)}
                    >
                      Send Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AdminMessages;
