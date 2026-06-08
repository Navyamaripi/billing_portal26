// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Payments.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import toast from 'react-hot-toast';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [formData, setFormData] = useState({ invoiceId: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search, filter, pagination states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchPayments();
    fetchInvoices();
  }, [page, limit, status]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/payments?page=${page}&limit=${limit}&search=${search}&status=${status}`);
      setPayments(data.payments || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPayments();
  };

  const fetchInvoices = async () => {
    try {
      const { data } = await api.get('/invoices'); 
      const unpaidInvoices = (data.invoices || []).filter(inv => inv.status !== 'paid' && inv.status !== 'cancelled');
      setInvoices(unpaidInvoices);
      if (unpaidInvoices.length > 0 && !formData.invoiceId) {
        setFormData({ invoiceId: unpaidInvoices[0]._id });
      }
    } catch (error) {
      console.error('Failed to fetch invoices');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post(`/invoices/${formData.invoiceId}/mark-paid`);
      toast.success('Payment recorded successfully');
      setIsModalOpen(false);
      fetchPayments();
      fetchInvoices(); 
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to record payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    { header: 'Transaction ID', accessor: (row) => row.transactionId || 'Manual' },
    { header: 'Invoice', accessor: (row) => row.invoiceId?.invoiceNumber || 'N/A' },
    { header: 'Customer', accessor: (row) => row.invoiceId?.customerId?.name || 'N/A' },
    { header: 'Amount', accessor: (row) => formatCurrency(row.amount) },
    { header: 'Method', accessor: (row) => <span className="capitalize">{row.paymentMethod}</span> },
    { header: 'Date', accessor: (row) => formatDate(row.paidAt || row.createdAt) },
    { header: 'Status', accessor: (row) => <Badge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Payments</h1>
        <Button onClick={() => setIsModalOpen(true)}>Record Payment</Button>
      </div>

      {/* Search and Filters */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-lg shadow-sm border border-gray-150">
        <div className="flex-1">
          <Input 
            placeholder="Search by customer name..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <div className="w-full sm:w-48">
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>

      <Table columns={columns} data={payments} isLoading={loading} />

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-150 gap-4">
        <div className="flex items-center space-x-2 text-sm text-gray-700">
          <span>Show</span>
          <select
            className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary text-sm"
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>entries (Total: {total})</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant="secondary" 
            size="sm" 
            disabled={page === 1} 
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-700">Page {page} of {totalPages}</span>
          <Button 
            variant="secondary" 
            size="sm" 
            disabled={page === totalPages} 
            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
          >
            Next
          </Button>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Manual Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Unpaid Invoice</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={formData.invoiceId}
              onChange={(e) => setFormData({...formData, invoiceId: e.target.value})}
              required
            >
              {invoices.length === 0 && <option value="">No unpaid invoices found</option>}
              {invoices.map(inv => (
                <option key={inv._id} value={inv._id}>{inv.invoiceNumber} - {formatCurrency(inv.total)}</option>
              ))}
            </select>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || invoices.length === 0}>{isSubmitting ? 'Saving...' : 'Mark as Paid'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Payments;
