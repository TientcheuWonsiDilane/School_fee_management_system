import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header.js';
import Body from './components/Body';
import Footer from './components/Footer'; 
import StudentPortal from './components/StudentPortal';
import StudentLogin from './components/StudentLogin';
import RoleSelection from './components/RoleSelection';
import About from './components/About';
import Contact from './components/Contact';
import BankLogin from './components/BankLogin';
import BankRegister from './components/BankRegister';
import AccountantLogin from './components/AccountantLogin';
import AccountantRegister from './components/AccountantRegister';
import BankDashboard from './components/BankDashboard';
import AccountantDashboard from './components/AccountantDashboard';
import AdminDashboard from './components/AdminDashboard';
import ChangePassword from './components/ChangePassword';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Header />
        <div className="content">
          <Routes>
            <Route path="/" element={<Body />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/select-role" element={<RoleSelection />} />
            
            {/* Auth Routes */}
            <Route path="/login/student" element={<StudentLogin />} />
            <Route path="/login/bank" element={<BankLogin />} />
            <Route path="/login/accountant" element={<AccountantLogin />} />
            <Route path="/register/bank" element={<BankRegister />} />
            <Route path="/register/accountant" element={<AccountantRegister />} />

            {/* Change Password (for first login) */}
            <Route path="/change-password" element={
              <ProtectedRoute roles={['student', 'bank', 'accountant', 'admin']}>
                <ChangePassword />
              </ProtectedRoute>
            } />

            {/* Student Dashboard */}
            <Route path="/student-dashboard" element={
              <ProtectedRoute roles={['student']}>
                <StudentPortal />
              </ProtectedRoute>
            } />

            {/* Bank Dashboard */}
            <Route path="/bank-dashboard" element={
              <ProtectedRoute roles={['bank']}>
                <BankDashboard />
              </ProtectedRoute>
            } />

            {/* Accountant Dashboard */}
            <Route path="/accountant-dashboard" element={
              <ProtectedRoute roles={['accountant']}>
                <AccountantDashboard />
              </ProtectedRoute>
            } />

            {/* Admin Dashboard (Head Accountant) */}
            <Route path="/admin-dashboard" element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
        <Footer />
      </Router>
    </AuthProvider>
  );
}

export default App;
