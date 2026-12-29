const LoanEMI=require("../models/LoanEMI");
const generateEMISchedule=async(loan)=>{
    const schedules=[];
    const startDate=new Date(loan.disbursementDate);
    const totalPaise=Math.round(loan.totalAmount*100);
    const emiPaise=Math.round(loan.emiAmount*100);
    for(let i=1;i<=loan.tenure;i++){
        const dueDate=new Date(startDate);
        dueDate.setUTCDate(1);
        dueDate.setUTCMonth(dueDate.getUTCMonth()+i);
        const lastDay=new Date(Date.UTC(dueDate.getUTCFullYear(),dueDate.getUTCMonth()+1,0)).getUTCDate();
        dueDate.setUTCDate(Math.min(startDate.getUTCDate(),lastDay));
        const amount=i===loan.tenure?totalPaise-emiPaise*(loan.tenure-1):emiPaise;
        schedules.push({
            updateOne:{
                filter:{loan:loan._id,installmentNumber:i},
                update:{$setOnInsert:{
                    loan:loan._id,
                    installmentNumber:i,
                    dueDate,
                    emiAmount:amount/100
                }},
                upsert:true
            }
        });
    }
    await LoanEMI.bulkWrite(schedules);
    return await LoanEMI.find({loan:loan._id}).sort({installmentNumber:1});
};
module.exports=generateEMISchedule;