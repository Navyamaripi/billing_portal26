// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Subscriptions.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import { formatCurrency } from '../utils/formatCurrency';
import toast from 'react-hot-toast';

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ plan: 'basic', interval: 'monthly' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchSubscriptions = async () => {
    try {
      const { data } = await api.get('/subscriptions');
      setSubscriptions(data || []);
    } catch (error) {
      toast.error('Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/subscriptions', formData);
      toast.success('Subscription created successfully');
      setIsModalOpen(false);
      fetchSubscriptions();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to create subscription');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelSubscription = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) return;
    try {
      await api.post(`/subscriptions/${id}/cancel`);
      toast.success('Subscription cancelled');
      fetchSubscriptions();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to cancel subscription');
    }
  };

  const columns = [
    { header: 'Plan', accessor: (row) => <span className="capitalize">{row.plan}</span> },
    { header: 'Interval', accessor: (row) => <span className="capitalize">{row.interval}</span> },
    { header: 'Amount', accessor: (row) => formatCurrency(row.amount) },
    { header: 'Status', accessor: (row) => <Badge status={row.status} /> },
    { header: 'Actions', accessor: (row) => (
      row.status !== 'cancelled' ? (
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-600 hover:text-red-800 hover:bg-red-50"
          onClick={() => handleCancelSubscription(row._id)}
        >
          Cancel
        </Button>
      ) : (
        <span className="text-gray-400 text-xs italic">Cancelled</span>
      )
    ) }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Subscriptions</h1>
        <Button onClick={() => setIsModalOpen(true)}>New Subscription</Button>
      </div>

      <Table columns={columns} data={subscriptions} isLoading={loading} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Subscription">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={formData.plan}
              onChange={(e) => setFormData({...formData, plan: e.target.value})}
            >
              <option value="free">Free</option>
              <option value="basic">Basic</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Interval</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={formData.interval}
              onChange={(e) => setFormData({...formData, interval: e.target.value})}
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Subscribe'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Subscriptions;
