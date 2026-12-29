const Customer=require("../models/Customer");
const Loan=require("../models/Loan");
const LoanEMI=require("../models/LoanEMI");
const Payment=require("../models/Payment");
const getDashboard=async(req,res)=>{
    try{
        const totalCustomers=await Customer.countDocuments();
        const totalLoans=await Loan.countDocuments();
        const pendingLoans=await Loan.countDocuments({status:"Pending"});
        const approvedLoans=await Loan.countDocuments({status:"Approved"});
        const rejectedLoans=await Loan.countDocuments({status:"Rejected"});
        const activeLoans=await Loan.countDocuments({status:"Disbursed"});
        const closedLoans=await Loan.countDocuments({status:"Closed"});
        const totalEMIs=await LoanEMI.countDocuments();
        const paidEMIs=await LoanEMI.countDocuments({status:"Paid"});
        const pendingEMIs=await LoanEMI.countDocuments({status:"Pending"});
        const partialEMIs=await LoanEMI.countDocuments({status:"Partial"});
        const overdueEMIs=await LoanEMI.countDocuments({
            status:{$in:["Pending","Partial"]},
            dueDate:{$lt:new Date()}
        });
        const totalPayments=await Payment.countDocuments();
        const loans=await Loan.find({status:{$in:["Disbursed","Closed"]}});
        const payments=await Payment.find();
        const totalDisbursedAmount=loans.reduce((sum,loan)=>sum+loan.loanAmount,0);
        const totalRepaymentAmount=loans.reduce((sum,loan)=>sum+loan.totalAmount,0);
        const totalOutstandingBalance=loans.reduce((sum,loan)=>sum+loan.outstandingBalance,0);
        const totalCollectedAmount=payments.reduce((sum,payment)=>sum+payment.amount,0);
        res.status(200).json({
            totalCustomers,
            totalLoans,
            pendingLoans,
            approvedLoans,
            rejectedLoans,
            activeLoans,
            closedLoans,
            totalEMIs,
            paidEMIs,
            pendingEMIs,
            partialEMIs,
            overdueEMIs,
            totalPayments,
            totalDisbursedAmount:Number(totalDisbursedAmount.toFixed(2)),
            totalRepaymentAmount:Number(totalRepaymentAmount.toFixed(2)),
            totalCollectedAmount:Number(totalCollectedAmount.toFixed(2)),
            totalOutstandingBalance:Number(totalOutstandingBalance.toFixed(2))
        });
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
module.exports={getDashboard};