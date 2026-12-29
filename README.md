# Loan Management System

A full-stack web application designed to manage customers, loan applications, EMI schedules, payments and financial reports through an admin dashboard.

## Features

- Admin authentication using JWT
- Password hashing using bcrypt
- Customer management with CRUD operations
- Loan application management
- Automatic EMI calculation
- Loan approval, rejection and disbursement
- Automatic EMI schedule generation
- Partial and full payment recording
- Overpayment validation
- Automatic loan closure
- Dynamic dashboard with financial statistics
- Loan, payment and overdue EMI reports
- Print and save reports as PDF
- Responsive user interface

## Technologies Used

### Frontend
- React.js
- JavaScript
- Bootstrap
- Bootstrap Icons
- React Router
- Axios
- Vite

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token
- bcryptjs

### Development Tools
- Visual Studio Code
- Thunder Client
- Git
- GitHub

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## Project Modules

| Module | Description |
|---|---|
| Authentication | Admin login and protected routes |
| Dashboard | Loan and payment statistics |
| Customers | Add, view, update and delete customers |
| Loans | Manage loan applications and status |
| EMI Schedule | View installments and repayment status |
| Payments | Record partial and full EMI payments |
| Reports | View, filter and print financial reports |

## Loan Workflow

Customer Registration → Loan Application → Loan Approval → Loan Disbursement → EMI Schedule Generation → Payment Recording → Loan Closure

## Installation

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Create a .env file inside the backend folder with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Create a .env file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

## Live Deployment

- Frontend: https://loan-management-system-ashen-nine.vercel.app
- Backend: https://loan-management-system-rjjl.onrender.com

## Security

- JWT-based authentication
- Password hashing
- Protected backend API routes
- Public admin registration disabled
- Environment variables for sensitive credentials

## Project Purpose

This project was developed to gain practical experience in full-stack web development, REST API integration, database management, authentication, financial calculations and cloud deployment.

This application is intended for educational and portfolio demonstration purposes. Payments are recorded in the system and do not involve real financial transactions.

## Developed By

Kondisetti Lakshmi Prasanna

B.Tech - Computer Science and Engineering