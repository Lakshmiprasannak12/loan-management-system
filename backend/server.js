const express=require("express");
const cors=require("cors");
const dotenv=require("dotenv");
const connectDB=require("./src/config/db");
const customerRoutes=require("./src/routes/customerRoutes");
const loanRoutes=require("./src/routes/loanRoutes");
const emiRoutes=require("./src/routes/emiRoutes");
const paymentRoutes=require("./src/routes/paymentRoutes");
const dashboardRoutes=require("./src/routes/dashboardRoutes");
const reportRoutes=require("./src/routes/reportRoutes");
const authRoutes=require("./src/routes/authRoutes");
const authMiddleware=require("./src/middleware/authMiddleware");
dotenv.config();
const app=express();
app.use(cors());
app.use(express.json());
app.get("/",(req,res)=>{
    res.send("Loan Management System Backend");
});
app.use("/api/auth",authRoutes);
app.use("/api/customers",authMiddleware,customerRoutes);
app.use("/api/loans",authMiddleware,loanRoutes);
app.use("/api/emis",authMiddleware,emiRoutes);
app.use("/api/payments",authMiddleware,paymentRoutes);
app.use("/api/dashboard",authMiddleware,dashboardRoutes);
app.use("/api/reports",authMiddleware,reportRoutes);
const PORT=process.env.PORT||5000;
connectDB().then(()=>{
    app.listen(PORT,()=>{
        console.log(`Server running on port ${PORT}`);
    });
});