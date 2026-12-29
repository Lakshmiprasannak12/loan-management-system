import {useState} from "react";
import {Link,useNavigate} from "react-router-dom";
import API from "../api/axios";
function Register(){
    const [form,setForm]=useState({
        name:"",
        email:"",
        password:""
    });
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(false);
    const navigate=useNavigate();
    const handleChange=(e)=>{
        setForm({...form,[e.target.name]:e.target.value});
    };
    const handleRegister=async(e)=>{
        e.preventDefault();
        setError("");
        setLoading(true);
        try{
            await API.post("/auth/register",form);
            navigate("/login");
        }catch(err){
            setError(err.response?.data?.message||"Registration failed");
        }finally{
            setLoading(false);
        }
    };
    return(
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light p-3">
            <div className="card border-0 shadow p-4 w-100" style={{maxWidth:"420px"}}>
                <div className="text-center mb-4">
                    <i className="bi bi-person-plus text-primary display-4"></i>
                    <h3 className="mt-3">Create Account</h3>
                    <p className="text-muted">Register your admin account</p>
                </div>
                {error&&<div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleRegister}>
                    <div className="mb-3">
                        <label className="form-label">Full Name</label>
                        <input type="text" name="name" className="form-control" placeholder="Enter your name" value={form.name} onChange={handleChange} required/>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input type="email" name="email" className="form-control" placeholder="Enter your email" value={form.email} onChange={handleChange} required/>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input type="password" name="password" className="form-control" placeholder="Enter your password" value={form.password} onChange={handleChange} minLength={8} required/>
                    </div>
                    <button className="btn btn-primary w-100" disabled={loading}>{loading?"Registering...":"Register"}</button>
                </form>
                <p className="text-center mt-3 mb-0">Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </div>
    );
}
export default Register;