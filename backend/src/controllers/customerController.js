const Customer=require("../models/Customer");
const Loan=require("../models/Loan");
const addCustomer=async(req,res)=>{
    try{
        const customer=await Customer.create(req.body);
        res.status(201).json(customer);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const getCustomers=async(req,res)=>{
    try{
        const customers=await Customer.find().sort({createdAt:-1});
        res.status(200).json(customers);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getCustomerById=async(req,res)=>{
    try{
        const customer=await Customer.findById(req.params.id);
        if(!customer){
            return res.status(404).json({message:"Customer not found"});
        }
        res.status(200).json(customer);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const updateCustomer=async(req,res)=>{
    try{
        const customer=await Customer.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});
        if(!customer){
            return res.status(404).json({message:"Customer not found"});
        }
        res.status(200).json(customer);
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
const deleteCustomer=async(req,res)=>{
    try{
        const loan=await Loan.exists({customer:req.params.id});
        if(loan){
            return res.status(400).json({message:"Customer has loan history"});
        }
        const customer=await Customer.findByIdAndDelete(req.params.id);
        if(!customer){
            return res.status(404).json({message:"Customer not found"});
        }
        res.status(200).json({message:"Customer deleted successfully"});
    }catch(error){
        res.status(400).json({message:error.message});
    }
};
module.exports={addCustomer,getCustomers,getCustomerById,updateCustomer,deleteCustomer};