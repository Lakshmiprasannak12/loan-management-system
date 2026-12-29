import {useEffect,useState} from "react";
import API from "../api/axios";
function Loans(){
    const initialForm={
        customer:"",
        loanType:"Personal",
        loanAmount:"",
        interestRate:"",
        tenure:"",
        purpose:""
    };
    const [loans,setLoans]=useState([]);
    const [customers,setCustomers]=useState([]);
    const [form,setForm]=useState(initialForm);
    const [showForm,setShowForm]=useState(false);
    const [search,setSearch]=useState("");
    const [statusFilter,setStatusFilter]=useState("");
    const [message,setMessage]=useState("");
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(true);
    const [saving,setSaving]=useState(false);
    const [updating,setUpdating]=useState(false);
    const fetchData=async()=>{
        try{
            const [loanRes,customerRes]=await Promise.all([
                API.get("/loans"),
                API.get("/customers")
            ]);
            setLoans(loanRes.data);
            setCustomers(customerRes.data);
        }catch(err){
            setError(err.response?.data?.message||"Failed to load data");
        }finally{
            setLoading(false);
        }
    };
    useEffect(()=>{
        fetchData();
    },[]);
    const handleChange=e=>{
        setForm({...form,[e.target.name]:e.target.value});
    };
    const currency=value=>Number(value||0).toLocaleString("en-IN",{
        style:"currency",
        currency:"INR"
    });
    const calculateEMI=()=>{
        const amount=Number(form.loanAmount);
        const rate=Number(form.interestRate)/1200;
        const months=Number(form.tenure);
        if(amount<=0||months<=0||rate<0||!Number.isInteger(months)){
            return {emi:0,totalInterest:0,totalAmount:0};
        }
        const emi=rate===0?amount/months:amount*rate*Math.pow(1+rate,months)/(Math.pow(1+rate,months)-1);
        return {
            emi,
            totalInterest:emi*months-amount,
            totalAmount:emi*months
        };
    };
    const emiDetails=calculateEMI();
    const handleSubmit=async e=>{
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);
        try{
            await API.post("/loans",{
                ...form,
                loanAmount:Number(form.loanAmount),
                interestRate:Number(form.interestRate),
                tenure:Number(form.tenure)
            });
            setMessage("Loan application submitted successfully");
            setForm(initialForm);
            setShowForm(false);
            await fetchData();
        }catch(err){
            setError(err.response?.data?.message||"Failed to apply loan");
        }finally{
            setSaving(false);
        }
    };
    const updateStatus=async(id,status)=>{
        if(!window.confirm(`Change loan status to ${status}?`)){
            return;
        }
        setMessage("");
        setError("");
        setUpdating(true);
        try{
            await API.put(`/loans/${id}/status`,{status});
            setMessage(`Loan status updated to ${status}`);
            await fetchData();
        }catch(err){
            setError(err.response?.data?.message||"Failed to update status");
            await fetchData();
        }finally{
            setUpdating(false);
        }
    };
    const statusColor={
        Pending:"warning",
        Approved:"info",
        Rejected:"danger",
        Disbursed:"primary",
        Closed:"success"
    };
    const filteredLoans=loans.filter(loan=>{
        const matchesSearch=[
            loan.customer?.name,
            loan.customer?.email,
            loan.loanType,
            loan._id
        ].some(value=>String(value||"").toLowerCase().includes(search.toLowerCase()));
        const matchesStatus=!statusFilter||loan.status===statusFilter;
        return matchesSearch&&matchesStatus;
    });
    return(
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div>
                    <h2 className="fw-bold">Loan Management</h2>
                    <p className="text-muted mb-0">Manage loan applications and approvals</p>
                </div>
                <button className="btn btn-primary" onClick={()=>{
                    setForm(initialForm);
                    setMessage("");
                    setError("");
                    setShowForm(true);
                }}>
                    <i className="bi bi-plus-circle me-2"></i>Apply Loan
                </button>
            </div>
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Total Loans</p>
                            <h3 className="text-primary">{loans.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Active Loans</p>
                            <h3 className="text-success">{loans.filter(loan=>loan.status==="Disbursed").length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Rejected Loans</p>
                            <h3 className="text-danger">{loans.filter(loan=>loan.status==="Rejected").length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            {message&&<div className="alert alert-success">{message}</div>}
            {error&&<div className="alert alert-danger">{error}</div>}
            {showForm&&(
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <h5 className="fw-bold mb-3">New Loan Application</h5>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">Select Customer</label>
                                    <select name="customer" className="form-select" value={form.customer} onChange={handleChange} required>
                                        <option value="">Select Customer</option>
                                        {customers.map(customer=>(
                                            <option key={customer._id} value={customer._id}>{customer.name} - {customer.email}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Loan Type</label>
                                    <select name="loanType" className="form-select" value={form.loanType} onChange={handleChange} required>
                                        {["Personal","Home","Vehicle","Education","Business"].map(type=>(
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Loan Amount (₹)</label>
                                    <input type="number" name="loanAmount" className="form-control" min="0.01" step="0.01" value={form.loanAmount} onChange={handleChange} required/>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Annual Interest Rate (%)</label>
                                    <input type="number" name="interestRate" className="form-control" min="0" max="100" step="0.01" value={form.interestRate} onChange={handleChange} required/>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Tenure (Months)</label>
                                    <input type="number" name="tenure" className="form-control" min="1" max="360" step="1" value={form.tenure} onChange={handleChange} required/>
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Loan Purpose</label>
                                    <textarea name="purpose" className="form-control" rows="3" value={form.purpose} onChange={handleChange} required/>
                                </div>
                                <div className="col-12">
                                    <div className="bg-light rounded p-3">
                                        <h6 className="fw-bold mb-3">Estimated EMI Calculation</h6>
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <small className="text-muted">Monthly EMI</small>
                                                <h5 className="text-primary">{currency(emiDetails.emi)}</h5>
                                            </div>
                                            <div className="col-md-4">
                                                <small className="text-muted">Total Interest</small>
                                                <h5 className="text-warning">{currency(emiDetails.totalInterest)}</h5>
                                            </div>
                                            <div className="col-md-4">
                                                <small className="text-muted">Total Repayment</small>
                                                <h5 className="text-success">{currency(emiDetails.totalAmount)}</h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12">
                                    <button type="submit" className="btn btn-primary me-2" disabled={saving}>
                                        {saving?"Submitting...":"Submit Application"}
                                    </button>
                                    <button type="button" className="btn btn-secondary" disabled={saving} onClick={()=>setShowForm(false)}>Cancel</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                        <h5 className="fw-bold mb-0">Loan List</h5>
                        <div className="d-flex flex-wrap gap-2">
                            <input type="search" className="form-control" style={{maxWidth:"240px"}} placeholder="Search loans..." value={search} onChange={e=>setSearch(e.target.value)}/>
                            <select className="form-select" style={{maxWidth:"160px"}} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
                                <option value="">All Status</option>
                                {Object.keys(statusColor).map(status=>(
                                    <option key={status} value={status}>{status}</option>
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
                                        <th>Customer</th>
                                        <th>Loan Type</th>
                                        <th>Amount</th>
                                        <th>Interest</th>
                                        <th>Tenure</th>
                                        <th>EMI</th>
                                        <th>Outstanding</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLoans.length===0?(
                                        <tr>
                                            <td colSpan="10" className="text-center text-muted py-4">No loans found</td>
                                        </tr>
                                    ):filteredLoans.map((loan,index)=>(
                                        <tr key={loan._id}>
                                            <td>{index+1}</td>
                                            <td>{loan.customer?.name||"Unknown"}</td>
                                            <td>{loan.loanType}</td>
                                            <td>{currency(loan.loanAmount)}</td>
                                            <td>{loan.interestRate}%</td>
                                            <td>{loan.tenure} Months</td>
                                            <td>{currency(loan.emiAmount)}</td>
                                            <td>{["Disbursed","Closed"].includes(loan.status)?currency(loan.outstandingBalance):"-"}</td>
                                            <td>
                                                <span className={`badge text-bg-${statusColor[loan.status]||"secondary"}`}>{loan.status}</span>
                                            </td>
                                            <td>
                                                {loan.status==="Pending"&&(
                                                    <div className="d-flex gap-2">
                                                        <button className="btn btn-success btn-sm" disabled={updating} onClick={()=>updateStatus(loan._id,"Approved")}>Approve</button>
                                                        <button className="btn btn-danger btn-sm" disabled={updating} onClick={()=>updateStatus(loan._id,"Rejected")}>Reject</button>
                                                    </div>
                                                )}
                                                {loan.status==="Approved"&&(
                                                    <button className="btn btn-primary btn-sm" disabled={updating} onClick={()=>updateStatus(loan._id,"Disbursed")}>Disburse</button>
                                                )}
                                                {["Rejected","Disbursed","Closed"].includes(loan.status)&&(
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <small className="text-muted">Showing {filteredLoans.length} of {loans.length} loans</small>
                </div>
            </div>
        </div>
    );
}
export default Loans;