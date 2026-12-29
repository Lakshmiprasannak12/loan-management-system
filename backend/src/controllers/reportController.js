const Loan=require("../models/Loan");
const LoanEMI=require("../models/LoanEMI");
const Payment=require("../models/Payment");
const getLoanReport=async(req,res)=>{
    try{
        const {status}=req.query;
        const filter={};
        if(status){
            filter.status=status;
        }
        const loans=await Loan.find(filter).populate("customer").sort({createdAt:-1});
        res.status(200).json(loans);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getPaymentReport=async(req,res)=>{
    try{
        const payments=await Payment.find().populate({
            path:"loan",
            populate:{path:"customer"}
        }).populate("emi").sort({paymentDate:-1});
        res.status(200).json(payments);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getOverdueReport=async(req,res)=>{
    try{
        const emis=await LoanEMI.find({
            status:{$in:["Pending","Partial"]},
            dueDate:{$lt:new Date()}
        }).populate({
            path:"loan",
            populate:{path:"customer"}
        }).sort({dueDate:1});
        res.status(200).json(emis);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
module.exports={getLoanReport,getPaymentReport,getOverdueReport};