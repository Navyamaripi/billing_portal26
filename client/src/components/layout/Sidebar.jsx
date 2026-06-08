// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\components\layout\Sidebar.jsx
import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  CreditCard, 
  Users, 
  Settings, 
  PieChart, 
  ShieldAlert,
  UserCircle
} from 'lucide-react';

const Sidebar = () => {
  const { hasRole } = useContext(AuthContext);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['super_admin', 'org_admin', 'billing_manager', 'employee'] },
    { name: 'Invoices', path: '/invoices', icon: FileText, roles: ['super_admin', 'org_admin', 'billing_manager', 'employee'] },
    { name: 'Subscriptions', path: '/subscriptions', icon: CreditCard, roles: ['super_admin', 'org_admin', 'billing_manager', 'employee'] },
    { name: 'Customers', path: '/customers', icon: Users, roles: ['super_admin', 'org_admin', 'billing_manager'] },
    { name: 'Payments', path: '/payments', icon: CreditCard, roles: ['super_admin', 'org_admin', 'billing_manager'] },
    { name: 'Reports', path: '/reports', icon: PieChart, roles: ['super_admin', 'org_admin', 'billing_manager'] },
    { name: 'Users', path: '/users', icon: UserCircle, roles: ['super_admin', 'org_admin'] },
    { name: 'Settings', path: '/settings', icon: Settings, roles: ['super_admin', 'org_admin'] },
    { name: 'Admin', path: '/admin', icon: ShieldAlert, roles: ['super_admin'] },
  ];

  return (
    <div className="flex flex-col w-64 bg-slate-900 h-full border-r border-slate-800">
      <div className="flex items-center justify-center h-16 bg-slate-950 border-b border-slate-800">
        <span className="text-white font-bold text-lg tracking-wider">SAAS BILLING</span>
      </div>
      <div className="overflow-y-auto overflow-x-hidden flex-grow">
        <ul className="flex flex-col py-4 space-y-1">
          <li className="px-5 hidden md:block">
            <div className="flex flex-row items-center h-8">
              <div className="text-sm font-light tracking-wide text-slate-400 uppercase">Menu</div>
            </div>
          </li>
          
          {navItems.map((item) => {
            if (!hasRole(item.roles)) return null;
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-primary pr-6 ${
                      isActive ? 'bg-slate-800 text-white border-primary' : ''
                    }`
                  }
                >
                  <span className="inline-flex justify-center items-center ml-4">
                    <Icon size={20} />
                  </span>
                  <span className="ml-2 text-sm tracking-wide truncate">{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
