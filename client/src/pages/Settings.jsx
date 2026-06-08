// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Settings.jsx
import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name, email: user.email });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/me', { name: profile.name });
      toast.success('Profile updated successfully');
      // Ideally refresh auth context here or let it fetch on reload
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
      
      <div className="bg-white shadow rounded-lg p-6 max-w-2xl">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Settings</h2>
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <Input 
            label="Name" 
            value={profile.name} 
            onChange={(e) => setProfile({...profile, name: e.target.value})} 
          />
          <Input 
            label="Email" 
            value={profile.email} 
            disabled 
            className="opacity-75"
          />
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </div>

      {user?.role === 'org_admin' && (
        <div className="bg-white shadow rounded-lg p-6 max-w-2xl mt-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Organization Settings</h2>
          <p className="text-sm text-gray-500 mb-4">Manage your company details and tax configurations here.</p>
          {/* Org settings form would go here */}
          <Button variant="secondary">Manage Organization</Button>
        </div>
      )}
    </div>
  );
};

export default Settings;
