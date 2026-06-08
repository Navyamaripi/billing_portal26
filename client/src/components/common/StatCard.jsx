// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\components\common\StatCard.jsx
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ label, value, change, changeType, icon: Icon, color = 'blue' }) => {
  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg p-5 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center">
        <div className="flex-1">
          <dt className="text-sm font-medium text-gray-500 truncate">{label}</dt>
          <dd className="mt-1 text-3xl font-semibold text-gray-900">{value}</dd>
        </div>
        {Icon && (
          <div className={`p-3 rounded-md ${colorStyles[color]}`}>
            <Icon size={24} />
          </div>
        )}
      </div>
      {change && (
        <div className="mt-4 flex items-center text-sm">
          {changeType === 'up' ? (
            <ArrowUpRight className="text-green-500 mr-1" size={16} />
          ) : (
            <ArrowDownRight className="text-red-500 mr-1" size={16} />
          )}
          <span className={changeType === 'up' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
            {change}
          </span>
          <span className="text-gray-500 ml-2">from last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
