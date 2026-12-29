import {useEffect,useState} from "react";
import API from "../api/axios";
function Dashboard(){
    const [data,setData]=useState(null);
    const [error,setError]=useState("");
    useEffect(()=>{
        const fetchDashboard=async()=>{
            try{
                const res=await API.get("/dashboard");
                setData(res.data);
            }catch(err){
                setError(err.response?.data?.message||"Failed to load dashboard");
            }
        };
        fetchDashboard();
    },[]);
    const currency=value=>Number(value||0).toLocaleString("en-IN",{
        style:"currency",
        currency:"INR"
    });
    if(error){
        return <div className="alert alert-danger">{error}</div>;
    }
    if(!data){
        return(
            <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading dashboard...</p>
            </div>
        );
    }
    const cards=[
        {title:"Total Customers",value:data.totalCustomers,icon:"bi-people",color:"primary"},
        {title:"Total Loans",value:data.totalLoans,icon:"bi-bank",color:"primary"},
        {title:"Active Loans",value:data.activeLoans,icon:"bi-activity",color:"info"},
        {title:"Closed Loans",value:data.closedLoans,icon:"bi-check-circle",color:"success"},
        {title:"Pending Loans",value:data.pendingLoans,icon:"bi-hourglass-split",color:"warning"},
        {title:"Rejected Loans",value:data.rejectedLoans,icon:"bi-x-circle",color:"danger"},
        {title:"Disbursed Amount",value:currency(data.totalDisbursedAmount),icon:"bi-cash-stack",color:"primary"},
        {title:"Total Collections",value:currency(data.totalCollectedAmount),icon:"bi-wallet2",color:"success"},
        {title:"Outstanding Balance",value:currency(data.totalOutstandingBalance),icon:"bi-currency-rupee",color:"danger"},
        {title:"Paid EMIs",value:data.paidEMIs,icon:"bi-calendar-check",color:"success"},
        {title:"Pending EMIs",value:data.pendingEMIs,icon:"bi-calendar-event",color:"warning"},
        {title:"Overdue EMIs",value:data.overdueEMIs,icon:"bi-exclamation-circle",color:"danger"}
    ];
    const loanStatus=[
        {name:"Pending",value:data.pendingLoans,color:"warning"},
        {name:"Approved",value:data.approvedLoans,color:"info"},
        {name:"Active",value:data.activeLoans,color:"primary"},
        {name:"Closed",value:data.closedLoans,color:"success"},
        {name:"Rejected",value:data.rejectedLoans,color:"danger"}
    ];
    const emiStatus=[
        {name:"Paid",value:data.paidEMIs,color:"success"},
        {name:"Pending",value:data.pendingEMIs,color:"warning"},
        {name:"Partial",value:data.partialEMIs,color:"info"}
    ];
    return(
        <div>
            <h2 className="fw-bold">Dashboard</h2>
            <p className="text-muted">Welcome to Loan Management System</p>
            <div className="row g-3">
                {cards.map(card=>(
                    <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
                        <div className="card dashboard-card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <div className={`text-${card.color} fs-3 mb-2`}>
                                    <i className={`bi ${card.icon}`}></i>
                                </div>
                                <p className="text-muted mb-2">{card.title}</p>
                                <h5 className={`fw-bold text-${card.color} mb-0`}>{card.value}</h5>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="row g-3 mt-2">
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <h5 className="fw-bold mb-4">Loan Status Overview</h5>
                            {loanStatus.map(item=>(
                                <div className="mb-3" key={item.name}>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>{item.name}</span>
                                        <span>{item.value}</span>
                                    </div>
                                    <div className="progress" style={{height:"10px"}}>
                                        <div className={`progress-bar bg-${item.color}`} style={{width:`${data.totalLoans?item.value/data.totalLoans*100:0}%`}}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <h5 className="fw-bold mb-4">EMI Status Overview</h5>
                            {emiStatus.map(item=>(
                                <div className="mb-3" key={item.name}>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>{item.name}</span>
                                        <span>{item.value}</span>
                                    </div>
                                    <div className="progress" style={{height:"10px"}}>
                                        <div className={`progress-bar bg-${item.color}`} style={{width:`${data.totalEMIs?item.value/data.totalEMIs*100:0}%`}}></div>
                                    </div>
                                </div>
                            ))}
                            <hr/>
                            <div className="d-flex justify-content-between">
                                <span>Total EMIs</span>
                                <strong>{data.totalEMIs}</strong>
                            </div>
                            <div className="d-flex justify-content-between mt-3">
                                <span>Total Payments</span>
                                <strong>{data.totalPayments}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default Dashboard;