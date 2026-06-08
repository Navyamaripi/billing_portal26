// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\utils\formatDate.js
import { format } from 'date-fns';

export const formatDate = (dateString, formatStr = 'MMM dd, yyyy') => {
  if (!dateString) return '';
  return format(new Date(dateString), formatStr);
};
