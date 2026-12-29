import {useState} from "react";
import {useNavigate} from "react-router-dom";
import API from "../api/axios";
function Login(){
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(false);
    const navigate=useNavigate();
    const handleLogin=async(e)=>{
        e.preventDefault();
        setError("");
        setLoading(true);
        try{
            const res=await API.post("/auth/login",{email,password});
            localStorage.setItem("token",res.data.token);
            localStorage.setItem("user",JSON.stringify(res.data.user));
            navigate("/dashboard");
        }catch(err){
            setError(err.response?.data?.message||"Login failed");
        }finally{
            setLoading(false);
        }
    };
    return(
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light p-3">
            <div className="card border-0 shadow p-4 w-100" style={{maxWidth:"420px"}}>
                <div className="text-center mb-4">
                    <i className="bi bi-bank text-primary display-4"></i>
                    <h3 className="mt-3">Loan Management System</h3>
                    <p className="text-muted">Sign in to your admin account</p>
                </div>
                {error&&<div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-control" placeholder="Enter your email" value={email} onChange={e=>setEmail(e.target.value)} required/>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-control" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/>
                    </div>
                    <button className="btn btn-primary w-100" disabled={loading}>{loading?"Logging in...":"Login"}</button>
                </form>
            </div>
        </div>
    );
}
export default Login;