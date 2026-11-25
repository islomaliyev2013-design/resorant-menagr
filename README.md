# RESTORA — Complete Restaurant Management System
### Enterprise Restaurant Operating System (POS, Multi-Floor CRM, KDS, Click Payments & Debt Ledger)

RESTORA is a complete, production-oriented restaurant management platform designed for real dining establishments, luxury lounges, banquet halls, and multi-floor restaurants. Built with **React 18**, **Vite**, **Tailwind CSS**, and **Supabase (PostgreSQL)**.

---

## 🚀 Key Highlights & Architectural Modules

### 1. 🎨 Premium White + Red Design System
- **Primary Background**: `#FFFFFF`
- **Secondary Background**: `#F8F8F8`
- **Primary Red**: `#DC2626` (Tailwind `red-600`)
- **Dark Text**: `#171717`
- **Secondary Text**: `#737373`
- **Borders**: `#E5E5E5`
- Light theme throughout the application, clean typography (`Inter`), minimal cards, and responsive layout.

---

### 2. 🛡️ Role-Based Access Control (RBAC) & Simulation Bar
Effortlessly switch between real restaurant roles directly from the persistent **Role Switcher Bar**:
- **OWNER**: Full access to restaurant operations, settings, and finances.
- **ADMIN**: Manage operations, staff, orders, products, expenses, and reports.
- **WAITER**: Manage assigned tables, create POS orders, and transmit tickets to the kitchen.
- **CASHIER**: Settle bills, process Click/Cash/Card payments, print receipts, and manage the Debt Ledger.
- **CHEF**: Real-time Kitchen Display System (KDS) with delayed order warnings and prep ticket statuses.

---

### 3. 📊 Main Executive Dashboard
- **Live Business KPIs**: Total Revenue Today, Total Expenses, Net Profit, Total Orders, Active Tables, Available Tables, Reserved Tables, Outstanding Customer Debts, Total Customers, Average Order Value.
- **Interactive Visualizations (Recharts)**:
  - Weekly Cash Flow (Revenue vs Expenses in UZS).
  - Payment Method Breakdown (Cash vs Click vs Card).
  - Sales by Category & Top 5 Selling Dishes.
- **Operational Feeds**: Live Kitchen & POS orders, table occupancy, and low-stock alerts.

---

### 4. 🏢 Multi-Floor & Table Management
- **Multi-Floor Support**: Add, edit, and organize unlimited dining areas (e.g. *Main Hall*, *Outdoor Garden Terrace*, *VIP Private Suites*).
- **Interactive Visual Floor Plan**: Real-time table cards with visual status badges:
  - `Available` (Emerald)
  - `Occupied` (Amber)
  - `Reserved` (Blue)
  - `Waiting for Payment` (Purple)
  - `Cleaning` (Red)
- **Table Operations**: Add/edit tables, change seating capacity, assign waiters, transfer guests/orders to another table, and merge tables.

---

### 5. 🛒 Point of Sale (POS) Order Management
- Floor and table selector with quick order-type switcher (*Dine-in*, *Takeaway*, *Delivery*).
- Category filtering & instant search with dish image previews and prep times.
- Order customizer: Chef notes per item (e.g., *"No onions"*, *"Well done"*).
- Automatic financial calculations: Subtotal, discretionary discount percentages, 12% VAT tax, and 10% service charge.
- Split-bill calculator for party dining.
- Instant transmission to Kitchen Display System (KDS).

---

### 6. 👨‍🍳 Real-time Kitchen Display System (KDS)
- Live incoming ticket board filtered by *All*, *New*, *Cooking*, or *Ready*.
- Elapsed cook timer on each ticket with delayed alert warning (highlighted red when `> 15 minutes`).
- Interactive dish item checkboxes for chefs plating individual courses.
- One-click ticket status transitions: **New** ➔ **Preparing** ➔ **Ready** ➔ **Served**.
- Web Audio API acoustic chime bell cue for incoming orders.

---

### 7. 📖 Customer Debt Ledger (Qarz Daftarchasi)
- Dedicated debt management module tailored for restaurant hospitality.
- Register deferred bills with customer link, order ID, promised due date, and reason.
- Accept partial payments via Cash, Click, or Card.
- Tracks remaining balances, debt creation date, and non-destructive payment history.
- Outstanding customer debts are separated from realized gross revenue in financial calculations.

---

### 8. 💳 Payment System & Official Click Integration
- Support for **Cash**, **Click**, **Card**, and **Mixed payments**.
- Official Click Merchant gateway modal:
  - Click Evolution QR code simulation.
  - Push notification phone invoicing.
  - USSD code generation (`*880*SERVICE*AMOUNT#`).
  - Transaction ID logging and Click invoice verification.
- **Printable Fiscal Receipt**: Formatted 80mm receipt with restaurant header, INN tax ID, itemized list, VAT, service charge, cashier name, and barcode/footer.

---

### 9. 📦 Inventory, Warehouse & Automatic Recipe Deduction
- Track raw ingredients in `kg`, `g`, `l`, `ml`, or `pcs`.
- Minimum stock safety threshold alert pills in the top navigation bar.
- Automatic ingredient deduction from stock whenever an order is completed, based on dish recipes.
- Restock delivery logging and raw material warehouse valuation in UZS.

---

### 10. 📈 Financial Reports & Complete Audit Trail
- P&L statements: Gross revenue, net revenue, overhead expenses, net operating profit.
- High-margin dish profitability analysis.
- One-click CSV financial export and printable reports.
- Comprehensive immutable audit log tracking every order, payment, debt, expense, and employee action.

---

## 🗄️ Database Architecture (Supabase PostgreSQL)

The file `supabase_schema.sql` contains the complete schema including:
1. `roles`
2. `restaurants`
3. `profiles`
4. `floors`
5. `restaurant_tables`
6. `customers`
7. `reservations`
8. `menu_categories`
9. `menu_items`
10. `ingredients`
11. `recipes`
12. `suppliers`
13. `purchases`
14. `purchase_items`
15. `inventory_movements`
16. `orders`
17. `order_items`
18. `payments`
19. `customer_debts`
20. `debt_payments`
21. `expenses`
22. `employees`
23. `salary_records`
24. `audit_logs`

Includes:
- Foreign keys with cascading constraints.
- Optimized performance indexes.
- PostgreSQL trigger `process_order_inventory_deduction()` that automatically updates ingredient stocks when an order is completed.
- Granular Row Level Security (RLS) policies.

---

## 💻 Running the Application

### 1. Development Server
```bash
npm run dev
```

### 2. Production Build & Preview
```bash
npm run build
npm run preview
```

