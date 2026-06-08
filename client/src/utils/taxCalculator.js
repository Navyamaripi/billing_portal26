// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\utils\taxCalculator.js
export const calculateLineItemTotal = (quantity, unitPrice, taxRate) => {
  const qty = parseFloat(quantity) || 0;
  const price = parseFloat(unitPrice) || 0;
  const tax = parseFloat(taxRate) || 0;
  
  const baseTotal = qty * price;
  const taxAmount = baseTotal * (tax / 100);
  return baseTotal + taxAmount;
};

export const calculateTotals = (items, globalDiscount = 0) => {
  let subtotal = 0;
  let taxAmount = 0;
  
  items.forEach(item => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.unitPrice) || 0;
    const tax = parseFloat(item.taxRate) || 0;
    
    const baseTotal = qty * price;
    subtotal += baseTotal;
    taxAmount += baseTotal * (tax / 100);
  });
  
  const total = subtotal + taxAmount - globalDiscount;
  
  return { subtotal, taxAmount, total };
};
