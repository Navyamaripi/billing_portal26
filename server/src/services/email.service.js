// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\services\email.service.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

module.exports = {
  async sendEmail({ to, subject, html, attachments = [] }) {
    if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your@email.com') {
      console.log(`\n================= EMAIL MOCK =================`);
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      // Extract URL if present for easy clicking in console
      const urlMatch = html.match(/href="([^"]+)"/);
      if (urlMatch) console.log(`Link: ${urlMatch[1]}`);
      console.log(`==============================================\n`);
      return true; // Mock success if not configured
    }

    try {
      const info = await transporter.sendMail({
        from: `"SaaS Billing" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        attachments,
      });
      console.log('Message sent: %s', info.messageId);
      return info;
    } catch (error) {
      console.error('Email send error:', error);
      throw error;
    }
  },

  async sendVerificationEmail(to, token) {
    // Actual API route is GET /api/auth/verify-email/:token which redirects
    const apiUrl = `http://localhost:5000/api/auth/verify-email/${token}`;
    
    return this.sendEmail({
      to,
      subject: 'Verify your email address',
      html: `
        <h2>Welcome to SaaS Billing!</h2>
        <p>Please verify your email by clicking the link below:</p>
        <a href="${apiUrl}">Verify Email</a>
      `
    });
  },

  async sendPasswordResetEmail(to, token) {
    const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
    return this.sendEmail({
      to,
      subject: 'Reset your password',
      html: `
        <p>You requested a password reset.</p>
        <p>Click <a href="${url}">here</a> to reset your password.</p>
        <p>If you did not request this, please ignore this email.</p>
      `
    });
  },

  async sendInvoiceEmail(to, invoice, pdfBuffer) {
    return this.sendEmail({
      to,
      subject: `Invoice ${invoice.invoiceNumber} from SaaS Billing`,
      html: `
        <p>Dear Customer,</p>
        <p>Please find attached your invoice <strong>${invoice.invoiceNumber}</strong> for amount <strong>${invoice.total.toFixed(2)}</strong>.</p>
        <p>Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}</p>
        <p>Thank you!</p>
      `,
      attachments: [
        {
          filename: `Invoice_${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
        }
      ]
    });
  }
};
