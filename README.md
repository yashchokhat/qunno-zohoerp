# ApexFlow ERP — Enterprise Commerce Cloud

A modern, enterprise e-commerce ERP management platform integrated directly with **Zoho ERP (v3 API)** for the India data centre (`https://accounts.zoho.in` & `https://www.zohoapis.in/erp/v3`). Synchronized with live organization (Org ID: `60093568477`).

Featuring **ApexFlow** modern minimalist light-mode branding, enterprise design system, real-time order tracking, catalog inventory, and bi-directional CRM integration. Built with **Next.js 16 (App Router)**, **React 19**, **Iron Session**, **Modern Enterprise Light CSS Design Tokens**, and **TypeScript**.

---

## 🚀 Quick Start

### 1. Installation

```bash
cd zoho-erp-ecom
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local` or run the setup helper:

```bash
# Generate password hash for admin:
npm run setup <your-password>

# Or generate a new random session secret:
npm run setup:secret
```

A pre-configured `.env.local` is already present for local development:
- **Default Username:** `admin`
- **Default Password:** `admin12345`

### 3. Run Automated Tests

```bash
npm test
```
Runs 27 automated unit tests covering OAuth state validation, token expiry buffer calculations, input validations, pagination clamping, API response parsing, environment configuration checks, and in-flight duplicate submission guards.

### 4. Start Development Server

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. You will be redirected to `/login`.

---

## 🔑 Zoho ERP OAuth Setup

To connect to live Zoho ERP data:

1. Visit [Zoho API Console](https://api-console.zoho.in/)
2. Register a **Server-based Application**:
   - **Client Name:** `Ecom Project`
   - **Homepage URL:** `http://localhost:3000`
   - **Authorized Redirect URI:** `http://localhost:3000/api/zoho/callback`
3. Add your credentials to `.env.local`:
   ```ini
   ZOHO_CLIENT_ID=your_client_id
   ZOHO_CLIENT_SECRET=your_client_secret
   ZOHO_REDIRECT_URI=http://localhost:3000/api/zoho/callback
   ZOHO_ACCOUNTS_URL=https://accounts.zoho.in
   ZOHO_API_BASE_URL=https://www.zohoapis.in/erp/v3
   ```
4. In the app, navigate to **Settings** (`/settings`) and click **Connect to Zoho ERP**.
5. Authorize the application and select your Zoho Organization.

### Required OAuth Scopes
- `ZohoERP.contacts.READ` & `ZohoERP.contacts.CREATE`
- `ZohoERP.settings.READ`
- `ZohoERP.salesorders.READ` & `ZohoERP.salesorders.CREATE`
- `ZohoERP.invoices.READ`

---

## 🛠 Features & Modules

| Module | Route | Capabilities |
|---|---|---|
| **Authentication** | `/login` | Secure bcrypt-verified admin login with encrypted iron-session cookies |
| **Dashboard** | `/dashboard` | Key metric cards (contacts, customers, vendors, items, orders, invoices), quick actions, connection status banner, recent orders & invoices |
| **Contacts** | `/contacts` & `/contacts/[id]` | List, search, filter (customers/vendors/all), create new contact modal, detailed view with addresses & financial balances |
| **Products & Items** | `/items` | Browse catalog, search, SKU display, real-time stock on hand, pricing, active/inactive status badges |
| **Sales Orders** | `/sales-orders` & `/sales-orders/[id]` | List with search & status filters, order creation modal with dynamic line items, total calculation, detail view with financial summaries |
| **Invoices** | `/invoices` | Read-only ledger view with overdue highlighting, status filters, payment dates, balance tracking |
| **Activity Log** | `/activity` | Complete audit log tracking all API requests, HTTP status codes, latency, and remediation hints |
| **Settings** | `/settings` | Zoho ERP connection state, OAuth initiate & disconnect, organization picker, token status, OAuth scope reference |

---

## 🛡 Security Architecture

- **Bcrypt Hash Escaping:** Proper Next.js `@next/env` dollar-sign escaping prevents silent variable expansion of password hashes.
- **CSRF State Verification:** 64-character hex cryptographic tokens passed in OAuth `state` parameter and verified in session callback.
- **Session Protection:** `iron-session` AES-256-GCM encrypted cookies with `HttpOnly`, `SameSite=Lax`, and 24-hour expiration.
- **Token Freshness:** Proactive token refresh with a 60-second early buffer to prevent race conditions during in-flight requests.
- **Rate Limit & Duplicate Guards:** In-flight request tracking prevents double submissions on form actions.
- **Input Sanitization:** Server-side validation and pagination clamping (1–100 items per page).

---

## 📜 Scripts

- `npm run dev`: Starts the Next.js dev server with Turbopack
- `npm run build`: Compiles optimized production bundle with TypeScript type checking
- `npm run start`: Runs the production server
- `npm run lint`: Runs ESLint flat config across the codebase
- `npm test`: Runs the automated test suite
- `npm run setup <password>`: Generates a bcrypt hash for `.env.local`
- `npm run setup:secret`: Generates a secure session secret
