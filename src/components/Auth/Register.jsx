import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState('Weak');
  const [message, setMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const validatePassword = (password) => {
    const newErrors = {};
    let strength = 0;

    if (password.length < 6) newErrors.password = 'Minimum 6 characters'; else strength++;
    if (!/[A-Z]/.test(password)) newErrors.password = (newErrors.password ? newErrors.password + ', ' : '') + 'At least one uppercase letter'; else strength++;
    if (!/[a-z]/.test(password)) newErrors.password = (newErrors.password ? newErrors.password + ', ' : '') + 'At least one lowercase letter'; else strength++;
    if (!/[0-9]/.test(password)) newErrors.password = (newErrors.password ? newErrors.password + ', ' : '') + 'At least one number'; else strength++;

    if (strength === 0) setPasswordStrength('Weak');
    else if (strength <= 2) setPasswordStrength('Medium');
    else setPasswordStrength('Strong');

    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === 'password') {
      setErrors(validatePassword(e.target.value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setErrors({});

    let newErrors = validatePassword(formData.password);
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, formData);
      setMessage(res.data.message);
      await login(formData.email, formData.password); // Auto-login after registration
      navigate('/dashboard');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        const apiErrors = {};
        err.response.data.errors.forEach(error => {
          apiErrors[error.param] = error.msg;
        });
        setErrors(apiErrors);
      } else if (err.response && err.response.data && err.response.data.message) {
        setMessage(err.response.data.message);
      } else {
        setMessage('Registration failed. Please try again.');
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center min-h-screen bg-light-beige/30 py-12"
    >
      <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-gray-100">
        <h2 className="font-heading text-3xl font-bold text-dark-slate mb-6 text-center">Register</h2>
        {message && <p className="text-center text-sm mb-4 text-red-500">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-natural-green focus:border-natural-green transition-all"
            />
            {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
          </div>
          <div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-natural-green focus:border-natural-green transition-all"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-natural-green focus:border-natural-green transition-all"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            <p className="text-xs mt-1 text-gray-500">Strength: <span className={`font-bold ${passwordStrength === 'Strong' ? 'text-green-500' : passwordStrength === 'Medium' ? 'text-yellow-500' : 'text-red-500'}`}>{passwordStrength}</span></p>
          </div>
          <div>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-natural-green focus:border-natural-green transition-all"
            />
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full bg-natural-green text-white py-3 rounded-xl font-bold hover:bg-natural-green/90 transition-all shadow-md"
          >
            Register
          </motion.button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account? <a href="/login" className="text-futuristic-blue hover:underline">Login here</a>
        </p>
      </div>
    </motion.div>
  );
};

export default Register;