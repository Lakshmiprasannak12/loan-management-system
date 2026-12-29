import {BrowserRouter,Routes,Route,Navigate} from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Loans from "./pages/Loans";
import EMISchedule from "./pages/EMISchedule";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import "./App.css";
function App(){
    return(
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace/>}/>
                <Route path="/login" element={<Login/>}/>
                <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard/>}/>
                    <Route path="/customers" element={<Customers/>}/>
                    <Route path="/loans" element={<Loans/>}/>
                    <Route path="/emis" element={<EMISchedule/>}/>
                    <Route path="/payments" element={<Payments/>}/>
                    <Route path="/reports" element={<Reports/>}/>
                </Route>
                <Route path="*" element={<Navigate to="/login" replace/>}/>
            </Routes>
        </BrowserRouter>
    );
}
export default App;