// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Users.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import toast from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'employee' });
  const [editingUser, setEditingUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data || []);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser._id}/role`, { role: formData.role });
        toast.success('User role updated successfully');
      } else {
        await api.post('/users/invite', formData);
        toast.success('User invited successfully');
      }
      setIsModalOpen(false);
      setEditingUser(null);
      setFormData({ name: '', email: '', role: 'employee' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Operation failed');
    }
  };

  const handleEditRole = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role });
    setIsModalOpen(true);
  };

  const handleRemoveUser = async (id) => {
    if (!window.confirm('Are you sure you want to remove this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User removed successfully');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to remove user');
    }
  };

  const columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Role', accessor: (row) => {
      const rolesMap = {
        super_admin: 'Super Admin',
        org_admin: 'Admin',
        billing_manager: 'Billing Manager',
        employee: 'Viewer'
      };
      return <span className="capitalize">{rolesMap[row.role] || row.role}</span>;
    } },
    { header: 'Status', accessor: (row) => (row.isEmailVerified ? 'Verified' : 'Pending') },
    { header: 'Actions', accessor: (row) => (
      <div className="flex space-x-2">
        <Button variant="ghost" size="sm" onClick={() => handleEditRole(row)}>Edit</Button>
        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleRemoveUser(row._id)}>Remove</Button>
      </div>
    ) }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">User Management</h1>
        <Button onClick={() => { setEditingUser(null); setFormData({ name: '', email: '', role: 'employee' }); setIsModalOpen(true); }}>Invite User</Button>
      </div>

      <Table columns={columns} data={users} isLoading={loading} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? "Edit User Role" : "Invite User"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required disabled={!!editingUser} />
          <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required disabled={!!editingUser} />
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              <option value="employee">Viewer</option>
              <option value="billing_manager">Billing Manager</option>
              <option value="org_admin">Admin</option>
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingUser ? 'Save Changes' : 'Send Invite'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Users;
