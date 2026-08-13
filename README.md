# Military Asset Management System

A web-based system for managing and tracking military assets across multiple bases.

The application provides a central place to manage assets, transfers, purchases, assignments, expenditures, bases, equipment types, audit logs, and reports.

---

---

# Demo Test Accounts

The following accounts can be used for testing the RBAC functionality.

> These are demo/test accounts. Do not use these credentials for a production system.

| Username    | Password        | Role                | Base      |
| ----------- | --------------- | ------------------- | --------- |
| `admin`     | `Admin@123`     | `ADMIN`             | All Bases |
| `commander` | `Commander@123` | `BASE_COMMANDER`    | Base 1    |
| `logistics` | `Logistics@123` | `LOGISTICS_OFFICER` | Base 1    |

---

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- Lucide React
- Recharts
- Axios
- React Router

### Backend

- Node.js
- Express.js
- JavaScript ES6+

### Database

- PostgreSQL
- SQL
- Neon PostgreSQL

### Authentication

- JWT
- Bcrypt

---

## Main Features

- User login and authentication
- Role-Based Access Control (RBAC)
- Military asset management
- Asset tracking across multiple bases
- Asset transfers between bases
- Purchase management
- Asset assignments
- Expenditure tracking
- Military base management
- Equipment type management
- Audit logs
- Dashboard and reports
- Database-driven calculations
- Protected API endpoints
- PostgreSQL database integration

---

## Project Structure

```text
Military_Asset_Management/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   │
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── routes/
│   │   └── ...
│   │
│   └── package.json
│
├── database/
│   └── ...
│
├── docs/
│   └── Military-Asset-Management-Documentation.pdf
│
└── README.md
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/venkateshmacherla/Military_Asset_Management.git
cd Military_Asset_Management
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../backend
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files.

Do not commit actual secrets, passwords, JWT secrets, or database credentials to GitHub.

### Backend Environment Variables

```env
PORT=5000
DATABASE_URL=your_postgresql_database_url
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

For the deployed application, `VITE_API_URL` should point to the deployed Render backend.

---

## Running the Project Locally

### Start Backend

From the `backend` directory:

```bash
npm run dev
```

### Start Frontend

From the `frontend` directory:

```bash
npm run dev
```

The frontend will run using the local development URL provided by Vite.

---

# Authentication

The application uses JWT-based authentication.

Passwords are protected using Bcrypt.

After successful login, the user's role is used to control access to different features and pages.

# Role-Based Access Control

The system uses Role-Based Access Control (RBAC) to control what each user can access and modify.

Users can only perform actions allowed for their assigned role.

RBAC is applied to operations such as:

- Viewing assets
- Creating and updating assets
- Transferring assets
- Managing purchases
- Managing assignments
- Managing expenditures
- Managing bases
- Managing equipment types
- Viewing audit logs
- Accessing reports

Different roles can be tested using the demo accounts provided above.

---

# Dashboard

The dashboard provides an overview of the asset management system.

It includes information such as:

- Total assets
- Asset status
- Assets by base
- Transfer information
- Purchase information
- Expenditure information
- Other system statistics

Dashboard information is loaded from the backend APIs and PostgreSQL database.

---

# Asset Management

The asset module allows authorized users to:

- View assets
- View individual asset details
- Create assets
- Update assets
- Delete assets
- View asset dashboard statistics

Assets can be associated with bases and equipment types.

---

# Transfers

The transfer module is used to manage the movement of assets between bases.

Users can:

- View transfers
- View transfer details
- Create new transfers

Transfer information is stored in the PostgreSQL database.

---

# Purchases

The purchase module is used to manage asset purchases.

Users can:

- View purchases
- View purchase details
- Create purchases

---

# Assignments

The assignment module manages assets assigned to personnel or operational use.

Users can:

- View assignments
- View assignment details
- Create assignments
- Update assignments
- Delete assignments

---

# Expenditures

The expenditure module is used to track expenses related to assets and operations.

Users can:

- View expenditures
- View expenditure details
- Create expenditures

---

# Bases and Equipment Types

The system supports the management of military bases and equipment types.

Authorized users can:

- View bases
- Create bases
- Update bases
- Delete bases
- View equipment types
- Create equipment types
- Update equipment types
- Delete equipment types

---

# Audit Logs

The system maintains audit information for important activities.

Audit logs can be accessed through the backend API.

```text
GET /api/audit-logs
GET /api/audit-logs/:id
```

This helps track important actions performed within the system.

---

# Reports

The reporting module provides system-level reporting.

```text
GET /api/reports
```

Reports use data stored in the PostgreSQL database.

---

# API Endpoints

## Authentication

```text
POST /api/auth/login
```

## Assets

```text
GET    /api/assets
GET    /api/assets/:id
POST   /api/assets
PATCH  /api/assets/:id
DELETE /api/assets/:id
GET    /api/assets/dashboard
```

## Transfers

```text
GET  /api/transfers
GET  /api/transfers/:id
POST /api/transfers
```

## Bases

```text
GET    /api/bases
GET    /api/bases/:id
POST   /api/bases
PATCH  /api/bases/:id
DELETE /api/bases/:id
```

## Equipment Types

```text
GET    /api/equipment-types
GET    /api/equipment-types/:id
POST   /api/equipment-types
PATCH  /api/equipment-types/:id
DELETE /api/equipment-types/:id
```

## Purchases

```text
GET  /api/purchases
GET  /api/purchases/:id
POST /api/purchases
```

## Assignments

```text
GET    /api/assignments
GET    /api/assignments/:id
POST   /api/assignments
PATCH  /api/assignments/:id
DELETE /api/assignments/:id
```

## Expenditures

```text
GET  /api/expenditures
GET  /api/expenditures/:id
POST /api/expenditures
```

## Audit Logs

```text
GET /api/audit-logs
GET /api/audit-logs/:id
```

## Reports

```text
GET /api/reports
```

---

# Database

The application uses PostgreSQL as the main database.

The production database is hosted using Neon PostgreSQL.

The database stores information related to:

- Users
- Assets
- Bases
- Equipment Types
- Transfers
- Purchases
- Assignments
- Audit Logs

Database operations are handled through the backend API using SQL.

---

# Application Architecture

```text
User
  |
Vercel
React + Vite Frontend
  |
  | API Requests
Render
Node.js + Express Backend
  |
  | SQL Queries
Neon PostgreSQL
Database
```

---

# Deployment

The application is deployed using:

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL

### Live Application

**Frontend**

https://military-asset-management-ebon.vercel.app

**Backend API**

https://military-asset-management-ogmr.onrender.com

### Backend Health Check

https://military-asset-management-ogmr.onrender.com/api/health

---

# Security

The application includes:

- JWT authentication
- Bcrypt password hashing
- Helmet security middleware
- CORS configuration
- Environment variables for sensitive configuration
- Role-based authorization
- Protected API operations

Sensitive credentials and secrets should always be stored in environment variables and should not be committed to the repository.

---

# Documentation

Detailed project documentation is provided separately as a PDF.

The documentation includes:

- Overall system architecture
- ER schema diagram
- API endpoint details
- RBAC authorization matrix
- Project setup instructions
- Database information
- Authentication details
- Sample test accounts
- Additional implementation details

The documentation file should be available at:

```text
docs/Military-Asset-Management-Documentation.pdf
```

---

# Video Walkthrough

A short video walkthrough demonstrates the main parts of the application.

The walkthrough covers:
https://www.loom.com/share/1a7d1e93779646f4ae4fab223a3107a8

- Project architecture
- Live application
- Dashboard
- Asset management
- Transfers
- Purchases
- RBAC and login switching
- Backend API functionality
- Database-driven calculations
- Transaction handling

---

# Future Improvements

Some possible future improvements include:

- Advanced reporting and analytics
- Report export functionality
- More detailed audit history
- Notifications
- Advanced search and filtering
- Improved user management
- More granular permissions

---

# Author

**Venkatesh Macharla**

Full Stack Developer
