const Loan=require("../models/Loan");
const LoanEMI=require("../models/LoanEMI");
const generateEMISchedule=require("../utils/generateEMISchedule");
const generateEMIs=async(req,res)=>{
    try{
        const loan=await Loan.findById(req.params.loanId);
        if(!loan){
            return res.status(404).json({message:"Loan not found"});
        }
        if(loan.status!=="Disbursed"){
            return res.status(400).json({message:"Loan must be disbursed"});
        }
        const schedules=await generateEMISchedule(loan);
        res.status(200).json(schedules);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const getAllEMIs=async(req,res)=>{
    try{
        const emis=await LoanEMI.find().populate("loan").sort({dueDate:1});
        res.status(200).json(emis);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getLoanEMIs=async(req,res)=>{
    try{
        const emis=await LoanEMI.find({loan:req.params.loanId}).sort({installmentNumber:1});
        res.status(200).json(emis);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
module.exports={generateEMIs,getAllEMIs,getLoanEMIs};