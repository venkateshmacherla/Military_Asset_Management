import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Purchases from "./pages/Purchases";
import Transfers from "./pages/Transfers";
import Assignments from "./pages/Assignments";
import AuditLogs from "./pages/AuditLogs";

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Authenticated routes - any logged-in role */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transfers" element={<Transfers />} />
        <Route path="/assignments" element={<Assignments />} />
      </Route>

      {/* Purchases: Admin, Base Commander, Logistics Officer (matches backend RBAC) */}
      <Route element={<ProtectedRoute roles={["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"]} />}>
        <Route path="/purchases" element={<Purchases />} />
      </Route>

      {/* Audit Trail: Admin only */}
      <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
        <Route path="/audit-logs" element={<AuditLogs />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
