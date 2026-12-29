const express=require("express");
const {generateEMIs,getAllEMIs,getLoanEMIs}=require("../controllers/emiController");
const router=express.Router();
router.post("/generate/:loanId",generateEMIs);
router.get("/",getAllEMIs);
router.get("/:loanId",getLoanEMIs);
module.exports=router;