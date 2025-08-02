import React, { useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { Link, useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/users/login', form);
      const { token, user } = res.data;
      // console.log('Token:', token);
// console.log('User:', user);


      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      setMessage('✅ Login successful');
      setTimeout(() => {
      if (user.role === 'admin') {
        navigate('/adminDashboard');
      } else if (user.role === 'seller') {
        navigate('/');
      } else {
        navigate('/');
      }
    }, 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.message || '❌ Login failed');
    }
  };

  return (
    <div className="auth-container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input name="email" placeholder="Email" onChange={handleChange} className="form-control" required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} className="form-control" required />
        <button className="btn btn-success mt-3" type="submit">Login</button>
      </form>
      {message && <p className="message">{message}</p>}
   <p className="mt-3">
  Not registered? <Link to="/register">Create an account</Link>
</p>
    </div>
  );
};

export default Login;
