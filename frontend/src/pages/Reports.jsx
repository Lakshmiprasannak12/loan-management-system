import {useEffect,useState} from "react";
import API from "../api/axios";
function Reports(){
    const [reportType,setReportType]=useState("loans");
    const [records,setRecords]=useState([]);
    const [statusFilter,setStatusFilter]=useState("");
    const [search,setSearch]=useState("");
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    useEffect(()=>{
        let active=true;
        const fetchReports=async()=>{
            setLoading(true);
            setError("");
            setRecords([]);
            try{
                const res=await API.get(`/reports/${reportType}`,{
                    params:reportType==="loans"&&statusFilter?{status:statusFilter}:{}
                });
                if(active){
                    setRecords(res.data);
                }
            }catch(err){
                if(active){
                    setError(err.response?.data?.message||"Failed to load reports");
                }
            }finally{
                if(active){
                    setLoading(false);
                }
            }
        };
        fetchReports();
        return()=>{
            active=false;
        };
    },[reportType,statusFilter]);
    const currency=value=>Number(value||0).toLocaleString("en-IN",{
        style:"currency",
        currency:"INR"
    });
    const formatDate=value=>value?new Date(value).toLocaleDateString("en-IN"):"-";
    const getRemaining=emi=>Math.max(0,Math.round((emi.emiAmount-emi.paidAmount)*100)/100);
    const reportTitles={
        loans:"Loan Reports",
        payments:"Payment Reports",
        overdue:"Overdue EMI Reports"
    };
    const statusColor={
        Pending:"warning",
        Approved:"info",
        Rejected:"danger",
        Disbursed:"primary",
        Closed:"success",
        Partial:"info",
        Paid:"success"
    };
    const changeReport=type=>{
        if(type!==reportType){
            setLoading(true);
            setRecords([]);
            setReportType(type);
            setStatusFilter("");
            setSearch("");
        }
    };
    const filteredRecords=records.filter(record=>{
        const customer=reportType==="loans"?record.customer:record.loan?.customer;
        return [
            customer?.name,
            customer?.email,
            record.loanType,
            record.loan?.loanType,
            record.receiptNumber,
            record.paymentMethod,
            record.status,
            record._id
        ].some(value=>String(value||"").toLowerCase().includes(search.toLowerCase()));
    });
    const totalAmount=filteredRecords.reduce((sum,record)=>{
        if(reportType==="loans"){
            return sum+Number(record.loanAmount||0);
        }
        if(reportType==="payments"){
            return sum+Number(record.amount||0);
        }
        return sum+getRemaining(record);
    },0);
    const amountTitle={
        loans:"Total Loan Amount Requested",
        payments:"Total Collections",
        overdue:"Total Overdue Amount"
    };
    const headers={
        loans:["S.No","Customer","Loan Type","Loan Amount","Interest Rate","Tenure","EMI","Outstanding","Status","Application Date"],
        payments:["S.No","Receipt Number","Customer","Loan Type","EMI No.","Amount","Method","Payment Date"],
        overdue:["S.No","Customer","Loan Type","EMI No.","Due Date","EMI Amount","Paid Amount","Remaining","Status"]
    };
    return(
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2 d-print-none">
                <div>
                    <h2 className="fw-bold">Reports Management</h2>
                    <p className="text-muted mb-0">View and print loan management reports</p>
                </div>
                <button className="btn btn-primary" onClick={()=>window.print()} disabled={loading||!!error}>
                    <i className="bi bi-printer me-2"></i>Print Report
                </button>
            </div>
            <div className="row g-3 mb-4 d-print-none">
                {[
                    {type:"loans",title:"Loan Reports",icon:"bi-bank"},
                    {type:"payments",title:"Payment Reports",icon:"bi-wallet2"},
                    {type:"overdue",title:"Overdue EMI Reports",icon:"bi-calendar-x"}
                ].map(item=>(
                    <div className="col-md-4" key={item.type}>
                        <button className={`btn w-100 p-4 shadow-sm ${reportType===item.type?"btn-primary":"btn-light bg-white"}`} onClick={()=>changeReport(item.type)}>
                            <i className={`bi ${item.icon} fs-2`}></i>
                            <h6 className="mt-2 mb-0">{item.title}</h6>
                        </button>
                    </div>
                ))}
            </div>
            {error&&<div className="alert alert-danger">{error}</div>}
            <div className="report-content">
                <div className="d-none d-print-block text-center mb-4">
                    <h2>Loan Management System</h2>
                    <h4>{reportTitles[reportType]}</h4>
                    <p>Generated on: {formatDate(new Date())}</p>
                    <p>Filter: {reportType==="loans"?statusFilter||"All Status":"All Records"} | Search: {search||"None"}</p>
                    <hr/>
                </div>
                <div className="row g-3 mb-4">
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <p className="text-muted">Total Records</p>
                                <h3 className="text-primary fw-bold">{filteredRecords.length}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <p className="text-muted">{amountTitle[reportType]}</p>
                                <h3 className="text-success fw-bold">{currency(totalAmount)}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="card border-0 shadow-sm">
                    <div className="card-body">
                        <h5 className="fw-bold mb-3">{reportTitles[reportType]}</h5>
                        <div className="row g-3 mb-4 d-print-none">
                            <div className="col-md-8">
                                <input type="search" className="form-control" placeholder="Search reports..." value={search} onChange={e=>setSearch(e.target.value)}/>
                            </div>
                            {reportType==="loans"&&(
                                <div className="col-md-4">
                                    <select className="form-select" value={statusFilter} onChange={e=>{
                                        setLoading(true);
                                        setStatusFilter(e.target.value);
                                    }}>
                                        <option value="">All Status</option>
                                        {["Pending","Approved","Rejected","Disbursed","Closed"].map(status=>(
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                        {loading?(
                            <div className="text-center py-4">
                                <div className="spinner-border text-primary"></div>
                                <p className="mt-2">Loading reports...</p>
                            </div>
                        ):(
                            <div className="table-responsive">
                                <table className="table table-bordered table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            {headers[reportType].map(header=>(
                                                <th key={header}>{header}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredRecords.length===0?(
                                            <tr>
                                                <td colSpan={headers[reportType].length} className="text-center text-muted py-4">
                                                    {error?"Unable to load records":"No records found"}
                                                </td>
                                            </tr>
                                        ):filteredRecords.map((record,index)=>(
                                            <tr key={record._id}>
                                                <td>{index+1}</td>
                                                {reportType==="loans"&&(
                                                    <>
                                                        <td>{record.customer?.name||"Unknown"}</td>
                                                        <td>{record.loanType}</td>
                                                        <td>{currency(record.loanAmount)}</td>
                                                        <td>{record.interestRate}%</td>
                                                        <td>{record.tenure} Months</td>
                                                        <td>{currency(record.emiAmount)}</td>
                                                        <td>{["Disbursed","Closed"].includes(record.status)?currency(record.outstandingBalance):"-"}</td>
                                                        <td>
                                                            <span className={`badge text-bg-${statusColor[record.status]||"secondary"}`}>{record.status}</span>
                                                        </td>
                                                        <td>{formatDate(record.applicationDate)}</td>
                                                    </>
                                                )}
                                                {reportType==="payments"&&(
                                                    <>
                                                        <td className="text-break">{record.receiptNumber}</td>
                                                        <td>{record.loan?.customer?.name||"Unknown"}</td>
                                                        <td>{record.loan?.loanType||"-"}</td>
                                                        <td>{record.emi?.installmentNumber||"-"}</td>
                                                        <td className="text-success fw-bold">{currency(record.amount)}</td>
                                                        <td>{record.paymentMethod}</td>
                                                        <td>{formatDate(record.paymentDate)}</td>
                                                    </>
                                                )}
                                                {reportType==="overdue"&&(
                                                    <>
                                                        <td>{record.loan?.customer?.name||"Unknown"}</td>
                                                        <td>{record.loan?.loanType||"-"}</td>
                                                        <td>{record.installmentNumber}</td>
                                                        <td className="text-danger">{formatDate(record.dueDate)}</td>
                                                        <td>{currency(record.emiAmount)}</td>
                                                        <td>{currency(record.paidAmount)}</td>
                                                        <td className="text-danger fw-bold">{currency(getRemaining(record))}</td>
                                                        <td>
                                                            <span className="badge text-bg-danger">Overdue</span>
                                                            <small className="d-block">{record.status}</small>
                                                        </td>
                                                    </>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <small className="text-muted">Total Records: {filteredRecords.length}</small>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default Reports;