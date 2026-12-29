import {useState} from "react";
import {Outlet} from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
function Layout(){
    const [showSidebar,setShowSidebar]=useState(window.innerWidth>=768);
    return(
        <div className="d-flex min-vh-100">
            {showSidebar&&<Sidebar/>}
            <div className="main-content flex-grow-1">
                <Navbar toggleSidebar={()=>setShowSidebar(!showSidebar)}/>
                <div className="p-3 p-md-4">
                    <Outlet/>
                </div>
            </div>
        </div>
    );
}
export default Layout;