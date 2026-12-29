const calculateEMI=(amount,interestRate,tenure)=>{
    const rate=interestRate/1200;
    const emi=rate===0?amount/tenure:(amount*rate)/(1-Math.pow(1+rate,-tenure));
    const totalAmount=Number((emi*tenure).toFixed(2));
    const totalInterest=Number((totalAmount-amount).toFixed(2));
    return {
        emiAmount:Number(emi.toFixed(2)),
        totalAmount,
        totalInterest
    };
};
module.exports=calculateEMI;