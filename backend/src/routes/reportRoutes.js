const express=require("express");
const {getLoanReport,getPaymentReport,getOverdueReport}=require("../controllers/reportController");
const router=express.Router();
router.get("/loans",getLoanReport);
router.get("/payments",getPaymentReport);
router.get("/overdue",getOverdueReport);
module.exports=router;