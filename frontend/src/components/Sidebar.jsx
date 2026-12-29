import {NavLink,useNavigate} from "react-router-dom";
function Sidebar(){
    const navigate=useNavigate();
    const links=[
        {name:"Dashboard",path:"/dashboard",icon:"bi-speedometer2"},
        {name:"Customers",path:"/customers",icon:"bi-people"},
        {name:"Loans",path:"/loans",icon:"bi-bank"},
        {name:"EMI Schedule",path:"/emis",icon:"bi-calendar-check"},
        {name:"Payments",path:"/payments",icon:"bi-wallet2"},
        {name:"Reports",path:"/reports",icon:"bi-bar-chart"}
    ];
    const handleLogout=()=>{
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };
    return(
        <div className="sidebar d-flex flex-column p-3">
            <h5 className="text-white mb-4">
                <i className="bi bi-bank me-2"></i>Loan Manager
            </h5>
            <small className="text-white-50 mb-3">MAIN MENU</small>
            {links.map(link=>(
                <NavLink key={link.path} to={link.path} className={({isActive})=>`sidebar-link ${isActive?"active":""}`}>
                    <i className={`bi ${link.icon} me-2`}></i>
                    {link.name}
                </NavLink>
            ))}
            <button className="btn btn-outline-light mt-auto" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-2"></i>Logout
            </button>
        </div>
    );
}
export default Sidebar;