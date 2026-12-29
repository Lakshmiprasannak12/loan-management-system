const express=require("express");
const {addPayment,getPayments,getPaymentById,getLoanPayments}=require("../controllers/paymentController");
const router=express.Router();
router.post("/",addPayment);
router.get("/",getPayments);
router.get("/loan/:loanId",getLoanPayments);
router.get("/:id",getPaymentById);
module.exports=router;