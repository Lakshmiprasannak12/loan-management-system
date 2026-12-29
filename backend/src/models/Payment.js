const mongoose=require("mongoose");
const paymentSchema=new mongoose.Schema({
    loan:{
        type:mongoose.Schema.Types.ObjectId,ref:"Loan",
        required:true
    },
    emi:{type:mongoose.Schema.Types.ObjectId,ref:"LoanEMI",required:true},
    receiptNumber:{type:String,required:true,unique:true},
    amount:{type:Number,required:true,min:0.01},
    paymentMethod:{type:String,enum:["Cash","Card","UPI","Bank Transfer"],required:true},
    paymentDate:{type:Date,default:Date.now}
},{timestamps:true});
module.exports=mongoose.model("Payment",paymentSchema);