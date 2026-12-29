import {useEffect,useState} from "react";
import API from "../api/axios";
function Payments(){
    const initialForm={
        loan:"",
        emi:"",
        amount:"",
        paymentMethod:"UPI"
    };
    const [payments,setPayments]=useState([]);
    const [loans,setLoans]=useState([]);
    const [emis,setEmis]=useState([]);
    const [form,setForm]=useState(initialForm);
    const [showForm,setShowForm]=useState(false);
    const [search,setSearch]=useState("");
    const [methodFilter,setMethodFilter]=useState("");
    const [message,setMessage]=useState("");
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(true);
    const [saving,setSaving]=useState(false);
    const [emiLoading,setEmiLoading]=useState(false);
    const paymentMethods=["Cash","Card","UPI","Bank Transfer"];
    const fetchData=async()=>{
        try{
            const [paymentRes,loanRes]=await Promise.all([
                API.get("/payments"),
                API.get("/loans")
            ]);
            setPayments(paymentRes.data);
            setLoans(loanRes.data);
        }catch(err){
            setError(err.response?.data?.message||"Failed to load payments");
        }finally{
            setLoading(false);
        }
    };
    useEffect(()=>{
        fetchData();
    },[]);
    const currency=value=>Number(value||0).toLocaleString("en-IN",{
        style:"currency",
        currency:"INR"
    });
    const formatDate=value=>value?new Date(value).toLocaleDateString("en-IN"):"-";
    const getRemaining=emi=>Math.max(0,Math.round((emi.emiAmount-emi.paidAmount)*100)/100);
    const selectedEMI=emis.find(emi=>emi._id===form.emi);
    const remainingAmount=selectedEMI?getRemaining(selectedEMI):0;
    const activeLoans=loans.filter(loan=>loan.status==="Disbursed");
    const handleLoanChange=async e=>{
        const loanId=e.target.value;
        setForm({...form,loan:loanId,emi:"",amount:""});
        setEmis([]);
        setError("");
        if(!loanId){
            return;
        }
        setEmiLoading(true);
        try{
            const res=await API.get(`/emis/${loanId}`);
            setEmis(res.data.filter(emi=>emi.status!=="Paid"));
        }catch(err){
            setError(err.response?.data?.message||"Failed to load installments");
        }finally{
            setEmiLoading(false);
        }
    };
    const handleEMIChange=e=>{
        const emiId=e.target.value;
        const emi=emis.find(item=>item._id===emiId);
        setForm({...form,emi:emiId,amount:emi?getRemaining(emi).toFixed(2):""});
    };
    const resetForm=()=>{
        setForm(initialForm);
        setEmis([]);
        setShowForm(false);
    };
    const handleSubmit=async e=>{
        e.preventDefault();
        setMessage("");
        setError("");
        const amount=Number(form.amount);
        if(!selectedEMI||!Number.isFinite(amount)||amount<=0||amount>remainingAmount){
            setError("Enter a valid payment amount");
            return;
        }
        if(!window.confirm(`Confirm payment of ${currency(amount)}?`)){
            return;
        }
        setSaving(true);
        try{
            const res=await API.post("/payments",{
                emi:form.emi,
                amount,
                paymentMethod:form.paymentMethod
            });
            setMessage(res.data.loanStatus==="Closed"?"Payment successful. Loan closed successfully":`Payment successful. EMI Status: ${res.data.emiStatus}`);
            resetForm();
            await fetchData();
        }catch(err){
            setError(err.response?.data?.message||"Payment failed");
        }finally{
            setSaving(false);
        }
    };
    const getPaymentLoan=payment=>{
        const loanId=payment.loan?._id||payment.loan;
        return loans.find(loan=>loan._id===loanId);
    };
    const filteredPayments=payments.filter(payment=>{
        const loan=getPaymentLoan(payment);
        const matchesSearch=[
            payment.receiptNumber,
            loan?.customer?.name,
            loan?.loanType,
            payment.paymentMethod
        ].some(value=>String(value||"").toLowerCase().includes(search.toLowerCase()));
        const matchesMethod=!methodFilter||payment.paymentMethod===methodFilter;
        return matchesSearch&&matchesMethod;
    });
    const totalCollected=payments.reduce((sum,payment)=>sum+Number(payment.amount),0);
    return(
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div>
                    <h2 className="fw-bold">Payment Management</h2>
                    <p className="text-muted mb-0">Manage EMI payments and transactions</p>
                </div>
                <button className="btn btn-primary" disabled={saving||emiLoading} onClick={()=>{
                    setForm(initialForm);
                    setEmis([]);
                    setMessage("");
                    setError("");
                    setShowForm(true);
                }}>
                    <i className="bi bi-plus-circle me-2"></i>Record Payment
                </button>
            </div>
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-wallet2 text-primary fs-3"></i>
                            <p className="text-muted mt-2">Total Payments</p>
                            <h3 className="text-primary fw-bold">{payments.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-cash-stack text-success fs-3"></i>
                            <p className="text-muted mt-2">Total Collections</p>
                            <h3 className="text-success fw-bold">{currency(totalCollected)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-bank text-warning fs-3"></i>
                            <p className="text-muted mt-2">Active Loans</p>
                            <h3 className="text-warning fw-bold">{activeLoans.length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            {message&&<div className="alert alert-success">{message}</div>}
            {error&&<div className="alert alert-danger">{error}</div>}
            {showForm&&(
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <h5 className="fw-bold mb-3">Record New Payment</h5>
                        <form onSubmit={handleSubmit}>
                            <fieldset disabled={saving}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">Select Loan</label>
                                        <select className="form-select" value={form.loan} onChange={handleLoanChange} disabled={emiLoading} required>
                                            <option value="">Select Loan</option>
                                            {activeLoans.map(loan=>(
                                                <option key={loan._id} value={loan._id}>
                                                    {loan.customer?.name} - {loan.loanType} - {currency(loan.loanAmount)} - {loan._id.slice(-6)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Select EMI Installment</label>
                                        <select className="form-select" value={form.emi} onChange={handleEMIChange} disabled={!form.loan||emiLoading} required>
                                            <option value="">{emiLoading?"Loading EMIs...":"Select EMI"}</option>
                                            {emis.map(emi=>(
                                                <option key={emi._id} value={emi._id}>
                                                    EMI {emi.installmentNumber} - {formatDate(emi.dueDate)} - {currency(getRemaining(emi))} - {emi.status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {form.loan&&!emiLoading&&emis.length===0&&(
                                        <div className="col-12">
                                            <div className="alert alert-info mb-0">No unpaid installments found</div>
                                        </div>
                                    )}
                                    {selectedEMI&&(
                                        <div className="col-12">
                                            <div className="bg-light rounded p-3">
                                                <div className="row g-3">
                                                    <div className="col-md-4">
                                                        <small className="text-muted">EMI Amount</small>
                                                        <h5 className="text-primary">{currency(selectedEMI.emiAmount)}</h5>
                                                    </div>
                                                    <div className="col-md-4">
                                                        <small className="text-muted">Paid Amount</small>
                                                        <h5 className="text-success">{currency(selectedEMI.paidAmount)}</h5>
                                                    </div>
                                                    <div className="col-md-4">
                                                        <small className="text-muted">Remaining Amount</small>
                                                        <h5 className="text-danger">{currency(remainingAmount)}</h5>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="col-md-6">
                                        <label className="form-label">Payment Amount (₹)</label>
                                        <input type="number" className="form-control" min="0.01" max={remainingAmount} step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} disabled={!selectedEMI} required/>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Payment Method</label>
                                        <select className="form-select" value={form.paymentMethod} onChange={e=>setForm({...form,paymentMethod:e.target.value})} required>
                                            {paymentMethods.map(method=>(
                                                <option key={method} value={method}>{method}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-12">
                                        <button type="submit" className="btn btn-success me-2" disabled={saving||!selectedEMI||emiLoading}>
                                            {saving?"Processing...":"Record Payment"}
                                        </button>
                                        <button type="button" className="btn btn-secondary" disabled={emiLoading} onClick={resetForm}>Cancel</button>
                                    </div>
                                </div>
                            </fieldset>
                        </form>
                    </div>
                </div>
            )}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <h5 className="fw-bold mb-3">Payment History</h5>
                    <div className="row g-3 mb-3">
                        <div className="col-md-8">
                            <input type="search" className="form-control" placeholder="Search customer or receipt number..." value={search} onChange={e=>setSearch(e.target.value)}/>
                        </div>
                        <div className="col-md-4">
                            <select className="form-select" value={methodFilter} onChange={e=>setMethodFilter(e.target.value)}>
                                <option value="">All Payment Methods</option>
                                {paymentMethods.map(method=>(
                                    <option key={method} value={method}>{method}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {loading?(
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                        </div>
                    ):(
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>S.No</th>
                                        <th>Receipt Number</th>
                                        <th>Customer</th>
                                        <th>Loan Type</th>
                                        <th>EMI No.</th>
                                        <th>Amount</th>
                                        <th>Payment Method</th>
                                        <th>Payment Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPayments.length===0?(
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted py-4">No payments found</td>
                                        </tr>
                                    ):filteredPayments.map((payment,index)=>{
                                        const loan=getPaymentLoan(payment);
                                        return(
                                            <tr key={payment._id}>
                                                <td>{index+1}</td>
                                                <td className="text-break">{payment.receiptNumber}</td>
                                                <td>{loan?.customer?.name||"Unknown"}</td>
                                                <td>{loan?.loanType||"-"}</td>
                                                <td>{payment.emi?.installmentNumber||"-"}</td>
                                                <td className="text-success fw-bold">{currency(payment.amount)}</td>
                                                <td>
                                                    <span className="badge text-bg-primary">{payment.paymentMethod}</span>
                                                </td>
                                                <td>{formatDate(payment.paymentDate)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="d-flex flex-wrap justify-content-between gap-2">
                        <small className="text-muted">Showing {filteredPayments.length} of {payments.length} payments</small>
                        <strong className="text-success">Filtered Total: {currency(filteredPayments.reduce((sum,payment)=>sum+Number(payment.amount),0))}</strong>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default Payments;