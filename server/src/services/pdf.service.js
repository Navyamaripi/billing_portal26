// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\services\pdf.service.js
const puppeteer = require('puppeteer');

module.exports = {
  async generateInvoicePDF(invoice, organization, customer) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
          .org-details h1 { margin: 0; color: #2563eb; }
          .invoice-details { text-align: right; }
          .invoice-details h2 { margin: 0 0 10px 0; color: #64748b; }
          .bill-to { margin-bottom: 40px; }
          .bill-to h3 { margin-bottom: 5px; color: #64748b; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
          th { background-color: #f8fafc; font-weight: bold; color: #64748b; }
          .totals { width: 50%; float: right; }
          .totals table { border: none; }
          .totals th, .totals td { padding: 8px 12px; border: none; }
          .totals .grand-total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; }
          .status { display: inline-block; padding: 6px 12px; border-radius: 4px; font-weight: bold; margin-top: 10px; }
          .status.paid { background: #dcfce7; color: #166534; }
          .status.overdue { background: #fee2e2; color: #991b1b; }
          .status.draft { background: #f1f5f9; color: #475569; }
          .footer { clear: both; margin-top: 50px; font-size: 0.9em; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="org-details">
            <h1>${organization.companyName}</h1>
            <p>GSTIN: ${organization.settings?.taxLabel || 'N/A'}</p>
          </div>
          <div class="invoice-details">
            <h2>INVOICE</h2>
            <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${new Date(invoice.issueDate).toLocaleDateString()}</p>
            <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
            <div class="status ${invoice.status.toLowerCase()}">${invoice.status.toUpperCase()}</div>
          </div>
        </div>

        <div class="bill-to">
          <h3>Bill To:</h3>
          <p><strong>${customer.name}</strong></p>
          <p>${customer.email}</p>
          ${customer.phone ? `<p>${customer.phone}</p>` : ''}
          ${customer.address?.line1 ? `<p>${customer.address.line1}, ${customer.address.city}, ${customer.address.state} ${customer.address.pincode}</p>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Tax %</th>
              <th style="text-align: right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>${item.unitPrice.toFixed(2)}</td>
                <td>${item.taxRate}%</td>
                <td style="text-align: right">${item.total.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <table>
            <tr>
              <th>Subtotal:</th>
              <td style="text-align: right">${invoice.subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <th>Tax (${organization.settings?.taxLabel || 'Tax'}):</th>
              <td style="text-align: right">${invoice.taxAmount.toFixed(2)}</td>
            </tr>
            ${invoice.discountAmount > 0 ? `
            <tr>
              <th>Discount:</th>
              <td style="text-align: right">-${invoice.discountAmount.toFixed(2)}</td>
            </tr>` : ''}
            <tr class="grand-total">
              <th>Total (${organization.settings?.currency || 'INR'}):</th>
              <td style="text-align: right">${invoice.total.toFixed(2)}</td>
            </tr>
          </table>
        </div>

        ${invoice.notes ? `
        <div style="clear: both; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee;">
          <h4>Notes:</h4>
          <p>${invoice.notes}</p>
        </div>` : ''}

        <div class="footer">
          <p>Thank you for your business!</p>
        </div>
      </body>
      </html>
    `;

    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', margin: { top: '40px', bottom: '40px', left: '40px', right: '40px' } });
    await browser.close();

    return pdfBuffer;
  }
};
