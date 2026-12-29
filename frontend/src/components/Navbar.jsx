function Navbar({toggleSidebar}){
    const user=JSON.parse(localStorage.getItem("user")||"{}");
    return(
        <nav className="navbar bg-white shadow-sm px-3 py-3">
            <div className="d-flex align-items-center">
                <button className="btn btn-light me-3" onClick={toggleSidebar} aria-label="Toggle sidebar">
                    <i className="bi bi-list fs-5"></i>
                </button>
                <h5 className="mb-0">Admin Panel</h5>
            </div>
            <div className="d-flex align-items-center gap-2">
                <i className="bi bi-person-circle fs-3 text-primary"></i>
                <div>
                    <div className="fw-bold">{user.name||"Admin"}</div>
                    <small className="text-muted">{user.role||"Admin"}</small>
                </div>
            </div>
        </nav>
    );
}
export default Navbar;
