// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\services\tax.service.js
module.exports = {
  calculateTax(subtotal, taxRate) {
    return parseFloat((subtotal * taxRate / 100).toFixed(2));
  },

  calculateLineItemTotal(quantity, unitPrice, taxRate, discount = 0) {
    const baseTotal = quantity * unitPrice;
    const discountAmt = baseTotal * (discount / 100);
    const taxable = baseTotal - discountAmt;
    const tax = taxable * (taxRate / 100);
    return {
      baseTotal,
      discountAmount: discountAmt,
      taxAmount: tax,
      total: taxable + tax,
    };
  },

  calculateInvoiceTotals(items) {
    // items: [{ quantity, unitPrice, taxRate, discount }]
    const subtotal = items.reduce((sum, i) => sum + (i.quantity * i.unitPrice), 0);
    const taxAmount = items.reduce((sum, i) => {
      const base = i.quantity * i.unitPrice;
      return sum + (base * (i.taxRate / 100));
    }, 0);
    return { subtotal, taxAmount, total: subtotal + taxAmount };
  }
};
