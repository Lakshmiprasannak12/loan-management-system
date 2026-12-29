const express=require("express");
const {addLoan,getLoans,getLoanById,updateLoanStatus}=require("../controllers/loanController");
const router=express.Router();
router.post("/",addLoan);
router.get("/",getLoans);
router.get("/:id",getLoanById);
router.put("/:id/status",updateLoanStatus);
module.exports=router;