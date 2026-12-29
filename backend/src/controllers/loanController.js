const Loan=require("../models/Loan");
const Customer=require("../models/Customer");
const calculateEMI=require("../utils/calculateEMI");
const generateEMISchedule=require("../utils/generateEMISchedule");
const addLoan=async(req,res)=>{
    try{
        const {customer,loanType,loanAmount,interestRate,tenure,purpose}=req.body;
        const existingCustomer=await Customer.findById(customer);
        if(!existingCustomer){
            return res.status(404).json({message:"Customer not found"});
        }
        if(!Number.isFinite(loanAmount)||loanAmount<=0||!Number.isFinite(interestRate)||interestRate<0||interestRate>100||!Number.isInteger(tenure)||tenure<=0||tenure>360){
            return res.status(400).json({message:"Invalid loan details"});
        }
        const emi=calculateEMI(loanAmount,interestRate,tenure);
        const loan=await Loan.create({
            customer,
            loanType,
            loanAmount,
            interestRate,
            tenure,
            purpose,
            ...emi,
            outstandingBalance:emi.totalAmount
        });
        res.status(201).json(loan);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const getLoans=async(req,res)=>{
    try{
        const loans=await Loan.find().populate("customer").sort({createdAt:-1});
        res.status(200).json(loans);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getLoanById=async(req,res)=>{
    try{
        const loan=await Loan.findById(req.params.id).populate("customer");
        if(!loan){
            return res.status(404).json({message:"Loan not found"});
        }
        res.status(200).json(loan);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const updateLoanStatus=async(req,res)=>{
    try{
        const {status}=req.body;
        const loan=await Loan.findById(req.params.id);
        if(!loan){
            return res.status(404).json({message:"Loan not found"});
        }
        const allowed={
            Pending:["Approved","Rejected"],
            Approved:["Disbursed"],
            Rejected:[],
            Disbursed:[],
            Closed:[]
        };
        if(!allowed[loan.status].includes(status)){
            return res.status(400).json({message:"Invalid status change"});
        }
        loan.status=status;
        if(status==="Disbursed"){
            loan.disbursementDate=new Date();
        }
        await loan.save();
        if(status==="Disbursed"){
            await generateEMISchedule(loan);
        }
        res.status(200).json(loan);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
module.exports={addLoan,getLoans,getLoanById,updateLoanStatus};