import {useEffect,useState} from "react";
import API from "../api/axios";
function Customers(){
    const initialForm={
        name:"",
        email:"",
        phone:"",
        address:"",
        dateOfBirth:""
    };
    const [customers,setCustomers]=useState([]);
    const [form,setForm]=useState(initialForm);
    const [editId,setEditId]=useState(null);
    const [showForm,setShowForm]=useState(false);
    const [search,setSearch]=useState("");
    const [message,setMessage]=useState("");
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(true);
    const [saving,setSaving]=useState(false);
    const fetchCustomers=async()=>{
        try{
            const res=await API.get("/customers");
            setCustomers(res.data);
        }catch(err){
            setError(err.response?.data?.message||"Failed to fetch customers");
        }finally{
            setLoading(false);
        }
    };
    useEffect(()=>{
        fetchCustomers();
    },[]);
    const handleChange=e=>{
        setForm({...form,[e.target.name]:e.target.value});
    };
    const resetForm=()=>{
        setForm(initialForm);
        setEditId(null);
        setShowForm(false);
    };
    const handleAdd=()=>{
        setForm(initialForm);
        setEditId(null);
        setMessage("");
        setError("");
        setShowForm(true);
    };
    const handleSubmit=async e=>{
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);
        try{
            if(editId){
                await API.put(`/customers/${editId}`,form);
                setMessage("Customer updated successfully");
            }else{
                await API.post("/customers",form);
                setMessage("Customer added successfully");
            }
            resetForm();
            await fetchCustomers();
        }catch(err){
            setError(err.response?.data?.message||"Operation failed");
        }finally{
            setSaving(false);
        }
    };
    const handleEdit=customer=>{
        setForm({
            name:customer.name,
            email:customer.email,
            phone:customer.phone,
            address:customer.address,
            dateOfBirth:customer.dateOfBirth?.split("T")[0]||""
        });
        setEditId(customer._id);
        setShowForm(true);
        setMessage("");
        setError("");
    };
    const handleDelete=async id=>{
        if(!window.confirm("Are you sure you want to delete this customer?")){
            return;
        }
        setMessage("");
        setError("");
        try{
            await API.delete(`/customers/${id}`);
            setMessage("Customer deleted successfully");
            if(editId===id){
                resetForm();
            }
            await fetchCustomers();
        }catch(err){
            setError(err.response?.data?.message||"Failed to delete customer");
        }
    };
    const filteredCustomers=customers.filter(customer=>
        [customer.name,customer.email,customer.phone].some(value=>
            String(value||"").toLowerCase().includes(search.toLowerCase())
        )
    );
    return(
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div>
                    <h2 className="fw-bold">Customer Management</h2>
                    <p className="text-muted mb-0">Manage all loan customers</p>
                </div>
                <button className="btn btn-primary" onClick={handleAdd}>
                    <i className="bi bi-person-plus me-2"></i>Add Customer
                </button>
            </div>
            {message&&<div className="alert alert-success">{message}</div>}
            {error&&<div className="alert alert-danger">{error}</div>}
            {showForm&&(
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <h5 className="fw-bold mb-3">{editId?"Edit Customer":"Add New Customer"}</h5>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">Full Name</label>
                                    <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} required/>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Email Address</label>
                                    <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required/>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Phone Number</label>
                                    <input type="tel" name="phone" className="form-control" value={form.phone} onChange={handleChange} pattern="[0-9]{10}" required/>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Date of Birth</label>
                                    <input type="date" name="dateOfBirth" className="form-control" value={form.dateOfBirth} onChange={handleChange} max={new Date().toLocaleDateString("en-CA")} required/>
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Address</label>
                                    <textarea name="address" className="form-control" rows="3" value={form.address} onChange={handleChange} required/>
                                </div>
                                <div className="col-12">
                                    <button type="submit" className="btn btn-primary me-2" disabled={saving}>
                                        {saving?"Saving...":editId?"Update Customer":"Save Customer"}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                        <h5 className="fw-bold mb-0">Customer List</h5>
                        <input type="search" className="form-control" style={{maxWidth:"320px"}} placeholder="Search customers..." value={search} onChange={e=>setSearch(e.target.value)}/>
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
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Date of Birth</th>
                                        <th>Address</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCustomers.length===0?(
                                        <tr>
                                            <td colSpan="7" className="text-center text-muted py-4">No customers found</td>
                                        </tr>
                                    ):filteredCustomers.map((customer,index)=>(
                                        <tr key={customer._id}>
                                            <td>{index+1}</td>
                                            <td>{customer.name}</td>
                                            <td>{customer.email}</td>
                                            <td>{customer.phone}</td>
                                            <td>{customer.dateOfBirth?.split("T")[0]}</td>
                                            <td>{customer.address}</td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button className="btn btn-warning btn-sm" onClick={()=>handleEdit(customer)} title="Edit Customer">
                                                        <i className="bi bi-pencil-square"></i>
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(customer._id)} title="Delete Customer">
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <small className="text-muted">Showing {filteredCustomers.length} of {customers.length} customers</small>
                </div>
            </div>
        </div>
    );
}
export default Customers;