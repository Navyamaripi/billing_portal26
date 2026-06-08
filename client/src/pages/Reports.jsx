import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import StatCard from '../components/common/StatCard';
import Button from '../components/common/Button';
import { TrendingUp, FileText } from 'lucide-react';
import { formatCurrencyShort } from '../utils/formatCurrency';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const Reports = () => {
  const [revenueData, setRevenueData] = useState(null);
  const [customersData, setCustomersData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const revRes = await api.get('/reports/revenue');
        const custRes = await api.get('/reports/customers');
        setRevenueData(revRes.data);
        setCustomersData(custRes.data);
      } catch (error) {
        toast.error('Failed to load reports data');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExport = async (type) => {
    try {
      const response = await api.get(`/reports/export?type=${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `export_${type}.csv`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  if (loading) return <div>Loading reports...</div>;

  // Format Monthly Revenue chart data
  const monthlyRevenueChartData = (revenueData?.labels || []).map((label, idx) => ({
    name: label,
    Billed: revenueData?.revenue[idx] || 0,
    Collected: revenueData?.collected[idx] || 0
  }));

  // Format Top Customers data
  const topCustomersChartData = (customersData?.topCustomers || []).map(tc => ({
    name: tc.name,
    Billed: tc.totalBilled || 0
  }));

  // Format Invoice Status Distribution data
  const statusDistribution = revenueData?.statusDistribution || {};
  const statusChartData = Object.keys(statusDistribution).map(statusKey => ({
    name: statusKey.charAt(0).toUpperCase() + statusKey.slice(1),
    value: statusDistribution[statusKey]
  })).filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
        <div className="space-x-2">
          <Button variant="secondary" onClick={() => handleExport('invoices')}>Export Invoices</Button>
          <Button variant="secondary" onClick={() => handleExport('payments')}>Export Payments</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard label="Total Revenue (12m)" value={formatCurrencyShort(revenueData?.collected?.reduce((a,b)=>a+b, 0) || 0)} icon={TrendingUp} color="green" />
        <StatCard label="Invoices Generated (12m)" value={revenueData?.invoiceCount || 0} icon={FileText} color="blue" />
        <StatCard label="Outstanding Amount" value={formatCurrencyShort(revenueData?.outstandingAmount || 0)} icon={TrendingUp} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-white shadow rounded-lg p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Monthly Revenue Trends</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenueChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="reportsColorBilled" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="reportsColorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Area type="monotone" dataKey="Billed" stroke="#3B82F6" fillOpacity={1} fill="url(#reportsColorBilled)" />
                <Area type="monotone" dataKey="Collected" stroke="#10B981" fillOpacity={1} fill="url(#reportsColorCollected)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Customer */}
        <div className="bg-white shadow rounded-lg p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Revenue by Customer</h2>
          <div className="h-72 w-full">
            {topCustomersChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400">No customer revenue history found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCustomersChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="Billed" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Invoice Status Distribution */}
        <div className="bg-white shadow rounded-lg p-6 border border-gray-100 lg:col-span-2">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Invoice Status Distribution</h2>
          <div className="h-72 w-full flex flex-col md:flex-row items-center justify-around">
            {statusChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400">No invoices generated yet</div>
            ) : (
              <>
                <div className="h-64 w-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4 md:mt-0">
                  {statusChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <span className="text-sm font-medium text-gray-700">{entry.name}: {entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
