// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Invoices.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import toast from 'react-hot-toast';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({ customerId: '', subtotal: 0, taxAmount: 0, dueDate: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);

  // Search, filter, pagination states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchInvoices();
    fetchCustomers();
  }, [page, limit, status]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/invoices?page=${page}&limit=${limit}&search=${search}&status=${status}`);
      setInvoices(data.invoices || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (error) {
      toast.error('Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInvoices();
  };

  const fetchCustomers = async () => {
    try {
      const { data } = await api.get('/customers');
      setCustomers(data.customers || []);
      if (data.customers?.length > 0 && !formData.customerId) {
        setFormData(prev => ({ ...prev, customerId: data.customers[0]._id }));
      }
    } catch (error) {
      console.error('Failed to fetch customers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingInvoice) {
        await api.put(`/invoices/${editingInvoice._id}`, {
          customerId: formData.customerId,
          subtotal: Number(formData.subtotal),
          taxAmount: Number(formData.taxAmount),
          dueDate: formData.dueDate
        });
        toast.success('Invoice updated successfully');
      } else {
        await api.post('/invoices', {
          customerId: formData.customerId,
          subtotal: Number(formData.subtotal),
          taxAmount: Number(formData.taxAmount),
          dueDate: formData.dueDate
        });
        toast.success('Invoice created successfully');
      }
      setIsModalOpen(false);
      setEditingInvoice(null);
      setFormData({ customerId: customers[0]?._id || '', subtotal: 0, taxAmount: 0, dueDate: '' });
      fetchInvoices();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      customerId: invoice.customerId?._id || invoice.customerId || '',
      subtotal: invoice.subtotal,
      taxAmount: invoice.taxAmount,
      dueDate: invoice.dueDate ? invoice.dueDate.split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteInvoice = async (id) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await api.delete(`/invoices/${id}`);
      toast.success('Invoice deleted');
      fetchInvoices();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to delete invoice');
    }
  };

  const handleDownloadPdf = async (id, number) => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice_${number}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const columns = [
    { header: 'Invoice Number', accessor: 'invoiceNumber' },
    { header: 'Customer', accessor: (row) => row.customerId?.name || 'N/A' },
    { header: 'Issue Date', accessor: (row) => formatDate(row.issueDate) },
    { header: 'Total', accessor: (row) => formatCurrency(row.total) },
    { header: 'Status', accessor: (row) => <Badge status={row.status} /> },
    { header: 'Actions', accessor: (row) => (
      <div className="flex space-x-2">
        <Button variant="ghost" size="sm" onClick={() => handleDownloadPdf(row._id, row.invoiceNumber)}>PDF</Button>
        {row.status !== 'paid' && (
          <>
            <Button variant="ghost" size="sm" onClick={() => handleEditClick(row)}>Edit</Button>
            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDeleteInvoice(row._id)}>Delete</Button>
          </>
        )}
      </div>
    ) }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Invoices</h1>
        <Button onClick={() => { setEditingInvoice(null); setFormData({ customerId: customers[0]?._id || '', subtotal: 0, taxAmount: 0, dueDate: '' }); setIsModalOpen(true); }}>Create Invoice</Button>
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
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>

      <Table columns={columns} data={invoices} isLoading={loading} />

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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingInvoice ? "Edit Invoice" : "Create Invoice"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={formData.customerId}
              onChange={(e) => setFormData({...formData, customerId: e.target.value})}
              required
            >
              {customers.length === 0 && <option value="">No customers available</option>}
              {customers.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <Input label="Subtotal" type="number" min="0" step="0.01" value={formData.subtotal} onChange={(e) => setFormData({...formData, subtotal: e.target.value})} required />
          <Input label="Tax Amount" type="number" min="0" step="0.01" value={formData.taxAmount} onChange={(e) => setFormData({...formData, taxAmount: e.target.value})} required />
          <Input label="Due Date" type="date" value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} required />

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || customers.length === 0}>{isSubmitting ? 'Saving...' : (editingInvoice ? 'Save Changes' : 'Create Invoice')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Invoices;
