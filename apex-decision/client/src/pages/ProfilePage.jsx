import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Spinner } from '../components/Loader';
import { FiUser, FiLock, FiSave, FiEye, FiEyeOff } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { setErrors({ name: 'Name required' }); return; }
    setProfileLoading(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setProfileLoading(false); }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const e2 = {};
    if (!pwForm.currentPassword) e2.currentPassword = 'Required';
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) e2.newPassword = 'Min 6 characters';
    if (pwForm.newPassword !== pwForm.confirmPassword) e2.confirmPassword = 'Passwords do not match';
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setPwLoading(true);
    try {
      await api.put('/auth/password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setPwLoading(false); }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-slide-up">
        <div className="page-header">
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">Manage your account and credentials</p>
        </div>

        {/* Avatar */}
        <div className="card mb-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white text-2xl font-bold shadow-medical">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-gray-900 font-heading text-lg">{user?.name}</p>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <span className={`mt-1 inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'}`}>
                {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="card mb-6">
          <h2 className="text-lg font-bold font-heading text-gray-900 mb-5 flex items-center gap-2">
            <FiUser className="w-5 h-5 text-primary-600" /> Personal Information
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" value={profileForm.name}
                onChange={e => { setProfileForm(f => ({...f, name: e.target.value})); setErrors(er => ({...er, name: ''})); }}
                className={`input-field ${errors.name ? 'border-red-400' : ''}`} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" value={profileForm.email}
                onChange={e => setProfileForm(f => ({...f, email: e.target.value}))}
                className="input-field" />
            </div>
            <button type="submit" disabled={profileLoading} className="btn-primary flex items-center gap-2">
              {profileLoading ? <Spinner size="sm" color="white" /> : <FiSave className="w-4 h-4" />}
              Save Changes
            </button>
          </form>
        </div>

        {/* Password Form */}
        <div className="card">
          <h2 className="text-lg font-bold font-heading text-gray-900 mb-5 flex items-center gap-2">
            <FiLock className="w-5 h-5 text-teal-600" /> Change Password
          </h2>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            {[
              { key: 'currentPassword', label: 'Current Password' },
              { key: 'newPassword', label: 'New Password' },
              { key: 'confirmPassword', label: 'Confirm New Password' },
            ].map(field => (
              <div key={field.key}>
                <label className="label">{field.label}</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm[field.key]}
                    onChange={e => { setPwForm(f => ({...f, [field.key]: e.target.value})); setErrors(er => ({...er, [field.key]: ''})); }}
                    placeholder="••••••••"
                    className={`input-field pl-10 pr-10 ${errors[field.key] ? 'border-red-400' : ''}`}
                  />
                  {field.key === 'currentPassword' && (
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPw ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
                {errors[field.key] && <p className="text-red-500 text-xs mt-1">{errors[field.key]}</p>}
              </div>
            ))}
            <button type="submit" disabled={pwLoading} className="btn-primary flex items-center gap-2">
              {pwLoading ? <Spinner size="sm" color="white" /> : <FiLock className="w-4 h-4" />}
              Update Password
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
