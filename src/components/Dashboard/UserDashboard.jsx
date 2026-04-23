import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import axios from 'axios';

const UserDashboard = () => {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });
  const [passwordStrength, setPasswordStrength] = useState('Weak');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    async function loadDashboardData() {
      const hasValidCredentials = Boolean(user && token);
      if (!hasValidCredentials) {
        return;
      }

      try {
        const profileRes = await axios.get(`${API_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(profileRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    
    loadDashboardData();
  }, [user, token]);

  const validateNewPassword = (password) => {
    const newErrors = {};
    let strength = 0;

    if (password.length < 6) newErrors.newPassword = 'Minimum 6 characters'; else strength++;
    if (!/[A-Z]/.test(password)) newErrors.newPassword = (newErrors.newPassword ? newErrors.newPassword + ', ' : '') + 'At least one uppercase letter'; else strength++;
    if (!/[a-z]/.test(password)) newErrors.newPassword = (newErrors.newPassword ? newErrors.newPassword + ', ' : '') + 'At least one lowercase letter'; else strength++;
    if (!/[0-9]/.test(password)) newErrors.newPassword = (newErrors.newPassword ? newErrors.newPassword + ', ' : '') + 'At least one number'; else strength++;

    if (strength === 0) setPasswordStrength('Weak');
    else if (strength <= 2) setPasswordStrength('Medium');
    else setPasswordStrength('Strong');

    return newErrors;
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    if (e.target.name === 'newPassword') {
      setPasswordErrors(validateNewPassword(e.target.value));
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordErrors({});

    let newErrors = validateNewPassword(passwordForm.newPassword);
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      newErrors.confirmNewPassword = 'New passwords do not match';
    }
    if (Object.keys(newErrors).length > 0) {
      setPasswordErrors(newErrors);
      return;
    }

    try {
      const res = await axios.put(`${API_URL}/api/users/profile/password`, passwordForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPasswordMessage({ type: 'success', text: res.data.message });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-dark-slate">Loading dashboard...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-24 bg-light-beige/30 min-h-screen"
    >
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar / Profile Info */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 h-fit">
          <h2 className="font-heading text-3xl font-bold text-dark-slate mb-6 flex items-center gap-3">
            <User size={28} className="text-natural-green" /> My Profile
          </h2>
          {profile && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-gray-700">
                <User size={20} className="text-futuristic-blue" />
                <span className="font-semibold">{profile.username}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <Mail size={20} className="text-futuristic-blue" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <span className="px-3 py-1 bg-natural-green/10 text-natural-green rounded-full text-xs font-bold uppercase">{profile.role}</span>
              </div>
            </div>
          )}

          <h3 className="font-heading text-xl font-bold text-dark-slate mt-10 mb-4 flex items-center gap-2">
            <Lock size={20} className="text-futuristic-purple" /> Change Password
          </h3>
          {passwordMessage.text && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-sm ${passwordMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {passwordMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {passwordMessage.text}
            </motion.div>
          )}
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <input type="password" name="currentPassword" placeholder="Current Password" value={passwordForm.currentPassword} onChange={handlePasswordChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-futuristic-purple focus:border-futuristic-purple" />
            </div>
            <div>
              <input type="password" name="newPassword" placeholder="New Password" value={passwordForm.newPassword} onChange={handlePasswordChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-futuristic-purple focus:border-futuristic-purple" />
              {passwordErrors.newPassword && <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>}
              <p className="text-xs mt-1 text-gray-500">Strength: <span className={`font-bold ${passwordStrength === 'Strong' ? 'text-green-500' : passwordStrength === 'Medium' ? 'text-yellow-500' : 'text-red-500'}`}>{passwordStrength}</span></p>
            </div>
            <div>
              <input type="password" name="confirmNewPassword" placeholder="Confirm New Password" value={passwordForm.confirmNewPassword} onChange={handlePasswordChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-futuristic-purple focus:border-futuristic-purple" />
              {passwordErrors.confirmNewPassword && <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmNewPassword}</p>}
            </div>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full bg-futuristic-blue text-white py-2 rounded-lg font-bold hover:bg-futuristic-blue/90 transition-all">
              Update Password
            </motion.button>
          </form>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-100">
          <h2 className="font-heading text-3xl font-bold text-dark-slate mb-6 flex items-center gap-3">
            <User size={28} className="text-futuristic-blue" /> Account Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-dark-slate text-lg mb-2">Profile Status</h4>
              <p className="text-gray-600 text-sm">Your account details and password settings are available from this dashboard.</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-dark-slate text-lg mb-2">Role Access</h4>
              <p className="text-gray-600 text-sm">Signed in as <span className="font-semibold">{profile?.role || 'user'}</span>. Additional tools appear automatically based on your account permissions.</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UserDashboard;
