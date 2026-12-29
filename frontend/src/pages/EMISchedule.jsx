import {useEffect,useState} from "react";
import API from "../api/axios";
function EMISchedule(){
    const [emis,setEmis]=useState([]);
    const [loans,setLoans]=useState([]);
    const [loanFilter,setLoanFilter]=useState("");
    const [statusFilter,setStatusFilter]=useState("");
    const [search,setSearch]=useState("");
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    const fetchData=async()=>{
        setLoading(true);
        setError("");
        try{
            const [emiRes,loanRes]=await Promise.all([
                API.get("/emis"),
                API.get("/loans")
            ]);
            setEmis(emiRes.data);
            setLoans(loanRes.data);
        }catch(err){
            setError(err.response?.data?.message||"Failed to load EMI schedule");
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
    const getLoanId=emi=>emi.loan?._id||emi.loan;
    const getLoan=emi=>loans.find(loan=>loan._id===getLoanId(emi));
    const getRemaining=emi=>Math.max(0,Math.round((emi.emiAmount-emi.paidAmount)*100)/100);
    const isOverdue=emi=>emi.status!=="Paid"&&new Date(emi.dueDate)<new Date();
    const statusColor={
        Pending:"warning",
        Partial:"info",
        Paid:"success"
    };
    const filteredEmis=emis.filter(emi=>{
        const loan=getLoan(emi);
        const matchesLoan=!loanFilter||getLoanId(emi)===loanFilter;
        const matchesStatus=!statusFilter||(statusFilter==="Overdue"?isOverdue(emi):emi.status===statusFilter);
        const matchesSearch=[
            loan?.customer?.name,
            loan?.loanType,
            getLoanId(emi),
            emi.installmentNumber
        ].some(value=>String(value||"").toLowerCase().includes(search.toLowerCase()));
        return matchesLoan&&matchesStatus&&matchesSearch;
    });
    const cards=[
        {title:"Total EMIs",value:emis.length,color:"primary",icon:"bi-calendar3"},
        {title:"Paid EMIs",value:emis.filter(emi=>emi.status==="Paid").length,color:"success",icon:"bi-check-circle"},
        {title:"Pending EMIs",value:emis.filter(emi=>emi.status==="Pending").length,color:"warning",icon:"bi-hourglass-split"},
        {title:"Partial EMIs",value:emis.filter(emi=>emi.status==="Partial").length,color:"info",icon:"bi-pie-chart"},
        {title:"Overdue EMIs",value:emis.filter(isOverdue).length,color:"danger",icon:"bi-exclamation-circle"}
    ];
    return(
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div>
                    <h2 className="fw-bold">EMI Schedule</h2>
                    <p className="text-muted mb-0">Track and manage loan installments</p>
                </div>
                <button className="btn btn-outline-primary" onClick={fetchData} disabled={loading}>
                    <i className="bi bi-arrow-clockwise me-2"></i>Refresh
                </button>
            </div>
            {error&&<div className="alert alert-danger">{error}</div>}
            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-5 g-3 mb-4">
                {cards.map(card=>(
                    <div className="col" key={card.title}>
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <i className={`bi ${card.icon} text-${card.color} fs-3`}></i>
                                <p className="text-muted mt-2 mb-2">{card.title}</p>
                                <h3 className={`fw-bold text-${card.color} mb-0`}>{card.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <h5 className="fw-bold mb-3">EMI Installments</h5>
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <label className="form-label">Select Loan</label>
                            <select className="form-select" value={loanFilter} onChange={e=>setLoanFilter(e.target.value)}>
                                <option value="">All Loans</option>
                                {loans.filter(loan=>["Disbursed","Closed"].includes(loan.status)).map(loan=>(
                                    <option key={loan._id} value={loan._id}>
                                        {loan.customer?.name} - {loan.loanType} - {currency(loan.loanAmount)} - {loan._id.slice(-6)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">EMI Status</label>
                            <select className="form-select" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
                                <option value="">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Partial">Partial</option>
                                <option value="Paid">Paid</option>
                                <option value="Overdue">Overdue</option>
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Search</label>
                            <input type="search" className="form-control" placeholder="Search EMI records..." value={search} onChange={e=>setSearch(e.target.value)}/>
                        </div>
                    </div>
                    {loading?(
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2">Loading EMI schedule...</p>
                        </div>
                    ):(
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>S.No</th>
                                        <th>Customer</th>
                                        <th>Loan Type</th>
                                        <th>Loan ID</th>
                                        <th>EMI No.</th>
                                        <th>Due Date</th>
                                        <th>EMI Amount</th>
                                        <th>Paid Amount</th>
                                        <th>Remaining</th>
                                        <th>Status</th>
                                        <th>Paid Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredEmis.length===0?(
                                        <tr>
                                            <td colSpan="11" className="text-center text-muted py-4">No EMI records found</td>
                                        </tr>
                                    ):filteredEmis.map((emi,index)=>{
                                        const loan=getLoan(emi);
                                        return(
                                            <tr key={emi._id}>
                                                <td>{index+1}</td>
                                                <td>{loan?.customer?.name||"Unknown"}</td>
                                                <td>{loan?.loanType||"-"}</td>
                                                <td>{String(getLoanId(emi)||"").slice(-6)}</td>
                                                <td>{emi.installmentNumber}</td>
                                                <td className={isOverdue(emi)?"text-danger fw-bold":""}>{formatDate(emi.dueDate)}</td>
                                                <td>{currency(emi.emiAmount)}</td>
                                                <td className="text-success">{currency(emi.paidAmount)}</td>
                                                <td className="text-danger">{currency(getRemaining(emi))}</td>
                                                <td>
                                                    <span className={`badge text-bg-${statusColor[emi.status]||"secondary"}`}>{emi.status}</span>
                                                    {isOverdue(emi)&&<span className="badge text-bg-danger ms-1">Overdue</span>}
                                                </td>
                                                <td>{formatDate(emi.paidDate)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <small className="text-muted">Showing {filteredEmis.length} of {emis.length} EMI records</small>
                </div>
            </div>
            <div className="row g-3 mt-2">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Total EMI Amount (Filtered)</p>
                            <h5 className="text-primary fw-bold">{currency(filteredEmis.reduce((sum,emi)=>sum+emi.emiAmount,0))}</h5>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Total Paid Amount (Filtered)</p>
                            <h5 className="text-success fw-bold">{currency(filteredEmis.reduce((sum,emi)=>sum+emi.paidAmount,0))}</h5>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <p className="text-muted">Total Remaining Amount (Filtered)</p>
                            <h5 className="text-danger fw-bold">{currency(filteredEmis.reduce((sum,emi)=>sum+getRemaining(emi),0))}</h5>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default EMISchedule;