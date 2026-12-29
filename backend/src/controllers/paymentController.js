const mongoose=require("mongoose");
const {randomUUID}=require("crypto");
const Payment=require("../models/Payment");
const Loan=require("../models/Loan");
const LoanEMI=require("../models/LoanEMI");
const addPayment=async(req,res)=>{
    const session=await mongoose.startSession();
    try{
        const {emi,amount,paymentMethod}=req.body;
        if(!Number.isFinite(amount)||amount<=0||Number(amount.toFixed(2))!==amount){
            return res.status(400).json({message:"Invalid payment amount"});
        }
        let result;
        await session.withTransaction(async()=>{
            const emiRecord=await LoanEMI.findById(emi).session(session);
            if(!emiRecord){
                throw new Error("EMI not found");
            }
            const loan=await Loan.findById(emiRecord.loan).session(session);
            if(!loan||loan.status!=="Disbursed"){
                throw new Error("Loan is not active");
            }
            if(emiRecord.status==="Paid"){
                throw new Error("EMI already paid");
            }
            const paymentPaise=Math.round(amount*100);
            const remainingPaise=Math.round(emiRecord.emiAmount*100)-Math.round(emiRecord.paidAmount*100);
            const balancePaise=Math.round(loan.outstandingBalance*100);
            if(paymentPaise>remainingPaise||paymentPaise>balancePaise){
                throw new Error("Payment exceeds remaining amount");
            }
            const [payment]=await Payment.create([{
                loan:loan._id,
                emi:emiRecord._id,
                receiptNumber:"REC-"+randomUUID(),
                amount,
                paymentMethod
            }],{session});
            emiRecord.paidAmount=(Math.round(emiRecord.paidAmount*100)+paymentPaise)/100;
            if(paymentPaise===remainingPaise){
                emiRecord.status="Paid";
                emiRecord.paidDate=new Date();
            }else{
                emiRecord.status="Partial";
            }
            await emiRecord.save({session});
            loan.outstandingBalance=(balancePaise-paymentPaise)/100;
            const paidEMIs=await LoanEMI.countDocuments({loan:loan._id,status:"Paid"}).session(session);
            if(loan.outstandingBalance===0&&paidEMIs===loan.tenure){
                loan.status="Closed";
                loan.closureDate=new Date();
            }
            await loan.save({session});
            result={
                message:"Payment successful",
                payment,
                emiStatus:emiRecord.status,
                outstandingBalance:loan.outstandingBalance,
                loanStatus:loan.status
            };
        });
        res.status(201).json(result);
    }catch(error){
        res.status(400).json({message:error.message});
    }finally{
        await session.endSession();
    }
};
const getPayments=async(req,res)=>{
    try{
        const payments=await Payment.find().populate("loan").populate("emi").sort({createdAt:-1});
        res.status(200).json(payments);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getPaymentById=async(req,res)=>{
    try{
        const payment=await Payment.findById(req.params.id).populate("loan").populate("emi");
        if(!payment){
            return res.status(404).json({message:"Payment not found"});
        }
        res.status(200).json(payment);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const getLoanPayments=async(req,res)=>{
    try{
        const payments=await Payment.find({loan:req.params.loanId}).populate("emi");
        res.status(200).json(payments);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
module.exports={addPayment,getPayments,getPaymentById,getLoanPayments};