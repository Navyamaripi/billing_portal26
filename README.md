<!-- C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\README.md -->
# Role-Based SaaS Billing Portal

A multi-tenant web application where organizations manage their billing, invoices, subscriptions, and payments.

## Stack
* MongoDB + Express.js + React.js + Node.js
* JWT + Refresh Tokens + RBAC
* Stripe + Razorpay
* Tailwind CSS

## Setup Instructions

1. **Clone & Install**
   ```bash
   cd server
   npm install
   cd ../client
   npm install
   ```

2. **Environment Variables**
   * Copy `server/.env.example` to `server/.env` and fill in your keys.

3. **Running Locally**
   * Start the backend: `cd server && npm run dev`
   * Start the frontend: `cd client && npm run dev`

## Roles
- `super_admin`: Full system access across all tenants
- `org_admin`: Full access within their organization
- `billing_manager`: Can manage invoices, payments, subscriptions
- `employee`: View access or restricted actions
