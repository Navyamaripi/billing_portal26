// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\pages\Admin.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import StatCard from '../components/common/StatCard';
import { Building, Users, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const Admin = () => {
  const [analytics, setAnalytics] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [analyticsRes, orgsRes] = await Promise.all([
          api.get('/admin/analytics/platform'),
          api.get('/admin/organizations')
        ]);
        setAnalytics(analyticsRes.data);
        setOrganizations(orgsRes.data);
      } catch (error) {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) return <div>Loading...</div>;

  const columns = [
    { header: 'Company Name', accessor: 'companyName' },
    { header: 'Domain', accessor: 'domain' },
    { header: 'Plan', accessor: (row) => <span className="capitalize">{row.plan}</span> },
    { header: 'Status', accessor: (row) => <Badge status={row.status} /> },
    { header: 'Created', accessor: (row) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Super Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard label="Total Organizations" value={analytics?.totalOrgs || 0} icon={Building} color="blue" />
        <StatCard label="Platform Revenue" value={`₹${analytics?.totalRevenue || 0}`} icon={DollarSign} color="green" />
        <StatCard label="Active Plans" value={analytics?.planDistribution?.length || 0} icon={Users} color="purple" />
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Organizations</h2>
        <Table columns={columns} data={organizations} isLoading={false} />
      </div>
    </div>
  );
};

export default Admin;
