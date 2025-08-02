import React, { useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'; // or your custom CSS file
import { Link, useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/users/register', form);
      setMessage('✅ Registered successfully. Please login.');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.message || '❌ Registration failed');
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Name" onChange={handleChange} className="form-control" required />
        <input name="email" placeholder="Email" onChange={handleChange} className="form-control" required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} className="form-control" required />
        <button className="btn btn-primary mt-3" type="submit">Register</button>
      </form>
      {message && <p className="message">{message}</p>}
      <p className="mt-3">
  Already have an account? <Link to="/login">Login</Link>
</p>

    </div>
  );
};

export default Register;
