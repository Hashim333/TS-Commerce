// import React, { useState } from 'react';
// import axios from 'axios';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import './App.css';
// import { Link, useNavigate } from 'react-router-dom';

// const Login: React.FC = () => {
//   const [form, setForm] = useState({ email: '', password: '' });
//   const [message, setMessage] = useState('');
//   const navigate = useNavigate();

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       const res = await axios.post('http://localhost:5000/api/users/login', form);
//       const { token, user } = res.data;
//       // console.log('Token:', token);
// // console.log('User:', user);


//       localStorage.setItem('authToken', token);
//       localStorage.setItem('user', JSON.stringify(user));
//       setMessage('✅ Login successful');
//       setTimeout(() => {
//       if (user.role === 'admin') {
//         navigate('/adminDashboard');
//       } else if (user.role === 'seller') {
//         navigate('/');
//       } else {
//         navigate('/');
//       }
//     }, 1500);
//     } catch (err: any) {
//       setMessage(err.response?.data?.message || '❌ Login failed');
//     }
//   };

//   return (
//     <div className="auth-container">
//       <h2>Login</h2>
//       <form onSubmit={handleSubmit}>
//         <input name="email" placeholder="Email" onChange={handleChange} className="form-control" required />
//         <input name="password" type="password" placeholder="Password" onChange={handleChange} className="form-control" required />
//         <button className="btn btn-success mt-3" type="submit">Login</button>
//       </form>
//       {message && <p className="message">{message}</p>}
//    <p className="mt-3">
//   Not registered? <Link to="/register">Create an account</Link>
// </p>
//     </div>
//   );
// };

// export default Login;
import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { Link, useNavigate } from "react-router-dom";

const Login: React.FC = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // 1. send login request
      const res = await axios.post("http://localhost:5000/api/users/login", form);
      const { token, user } = res.data;

      // 2. save token & user in localStorage
      localStorage.setItem("authToken", token);
      localStorage.setItem("user", JSON.stringify(user));

      // 3. immediately check secure-data with this token
      await axios.get("http://localhost:5000/api/users/secure-data", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("✅ Login successful");

      // 4. redirect based on role
      setTimeout(() => {
        if (user.role === "admin") {
          navigate("/adminDashboard");
        } else if (user.role === "seller") {
          navigate("/sellerDashboard");
        } else {
          navigate("/"); // normal user
        }
      }, 1200);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "❌ Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container d-flex justify-content-center align-items-center vh-100">
      <div
        className="card p-4 shadow-lg rounded"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <h2 className="text-center mb-4">Login</h2>
        <form onSubmit={handleSubmit}>
          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={handleChange}
            className="form-control mb-3"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            className="form-control mb-3"
            required
          />
          <button
            className="btn btn-success w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && <p className="message text-center mt-3">{message}</p>}

        <p className="mt-3 text-center">
          Not registered? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
