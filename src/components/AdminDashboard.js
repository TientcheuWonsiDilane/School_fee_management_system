import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI, authAPI, paymentAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [school, setSchool] = useState(null);
  const [students, setStudents] = useState([]);
  const [bankStaff, setBankStaff] = useState([]);
  const [accountants, setAccountants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);

  // New student form
  const [newStudent, setNewStudent] = useState({
    fullName: '', email: '', matricule: '', department: '', studentClass: '', totalFees: ''
  });
  const [formLoading, setFormLoading] = useState(false);

  // New bank staff form
  const [newBankStaff, setNewBankStaff] = useState({
    fullName: '', email: '', staffId: '', bankBranch: ''
  });
  const [bankFormLoading, setBankFormLoading] = useState(false);

  // New accountant form
  const [newAccountant, setNewAccountant] = useState({
    fullName: '', email: '', staffId: '', office: ''
  });
  const [accFormLoading, setAccFormLoading] = useState(false);

  useEffect(() => {
    loadDashboard();
    loadStudents();
    loadBankStaff();
    loadAccountants();
    loadPayments();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await adminAPI.getDashboard();
      setStats(data.stats);
      setSchool(data.school);
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  const loadStudents = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (classFilter) params.set('class', classFilter);
      if (deptFilter) params.set('department', deptFilter);
      if (statusFilter) params.set('status', statusFilter);
      const qs = params.toString();
      const data = await adminAPI.getAllStudents(qs ? `?${qs}` : '');
      setStudents(data.students || []);
      const uniqueClasses = [...new Set(data.students.map(s => s.studentClass).filter(Boolean))];
      const uniqueDepts = [...new Set(data.students.map(s => s.department).filter(Boolean))];
      setClasses(uniqueClasses);
      setDepartments(uniqueDepts);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load students: ' + err.message });
    }
  }, [searchQuery, classFilter, deptFilter, statusFilter]);

  const loadBankStaff = async () => {
    try {
      const data = await adminAPI.getBankStaff();
      setBankStaff(data.staff || []);
    } catch (err) {
      // ignore
    }
  };

  const loadAccountants = async () => {
    try {
      const data = await authAPI.getSchoolAccountants();
      setAccountants(data.accountants || []);
    } catch (err) {
      // ignore
    }
  };

  const loadPayments = async () => {
    try {
      const data = await paymentAPI.getAllPayments();
      setPayments(data.payments || []);
    } catch (err) {
      // ignore
    }
  };

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'students') loadStudents();
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, loadStudents]);

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await authAPI.registerStudent({
        ...newStudent,
        totalFees: Number(newStudent.totalFees)
      });
      setMessage({ type: 'success', text: `✅ Student ${newStudent.fullName} registered. Default password: 00000` });
      setNewStudent({ fullName: '', email: '', matricule: '', department: '', studentClass: '', totalFees: '' });
      loadStudents();
      loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setFormLoading(false);
    }
  };

  const handleRegisterBankStaff = async (e) => {
    e.preventDefault();
    setBankFormLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await authAPI.registerBankStaff(newBankStaff);
      setMessage({ type: 'success', text: `✅ Bank staff ${newBankStaff.fullName} registered. Default password: 12345` });
      setNewBankStaff({ fullName: '', email: '', staffId: '', bankBranch: '' });
      loadBankStaff();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBankFormLoading(false);
    }
  };

  const handleRegisterAccountant = async (e) => {
    e.preventDefault();
    setAccFormLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await authAPI.registerAccountant(newAccountant);
      setMessage({ type: 'success', text: `✅ Accountant ${newAccountant.fullName} registered. Default password: 12345` });
      setNewAccountant({ fullName: '', email: '', staffId: '', office: '' });
      loadAccountants();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setAccFormLoading(false);
    }
  };

  const handleDeactivateStudent = async (id) => {
    if (!window.confirm('Deactivate this student account?')) return;
    try {
      await adminAPI.deactivateStudent(id);
      setMessage({ type: 'success', text: 'Student deactivated' });
      loadStudents();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleDeactivateBankStaff = async (id) => {
    if (!window.confirm('Deactivate this bank staff account?')) return;
    try {
      await adminAPI.deactivateBankStaff(id);
      setMessage({ type: 'success', text: 'Bank staff deactivated' });
      loadBankStaff();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const activeStudents = students.filter(s => s.isActive);

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">🏫</div>
          <div>
            <h2>UniPay</h2>
            <span className="admin-school-name">{school?.name || user?.email}</span>
          </div>
        </div>

        <div className="admin-user-card">
          <div className="admin-avatar">{user?.fullName?.split(' ').map(n => n[0]).join('')}</div>
          <div>
            <p className="admin-user-name">{user?.fullName}</p>
            <p className="admin-user-role">Head Accountant</p>
          </div>
        </div>

        <nav className="admin-nav">
          <button className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}>
            <span className="nav-icon">📊</span> Dashboard
          </button>
          <button className={`admin-nav-item ${activeTab === 'add-student' ? 'active' : ''}`}
            onClick={() => setActiveTab('add-student')}>
            <span className="nav-icon">➕</span> Add Student
          </button>
          <button className={`admin-nav-item ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => { setActiveTab('students'); loadStudents(); }}>
            <span className="nav-icon">👥</span> Students
          </button>
          <button className={`admin-nav-item ${activeTab === 'bank-staff' ? 'active' : ''}`}
            onClick={() => setActiveTab('bank-staff')}>
            <span className="nav-icon">🏦</span> Bank Staff
          </button>
          <button className={`admin-nav-item ${activeTab === 'accountants' ? 'active' : ''}`}
            onClick={() => setActiveTab('accountants')}>
            <span className="nav-icon">💼</span> Accountants
          </button>
          <button className={`admin-nav-item ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}>
            <span className="nav-icon">💳</span> Payments
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Bar */}
        <header className="admin-topbar">
          <div className="admin-search">
            <span className="search-emoji">🔍</span>
            <input
              type="text"
              placeholder="Search students, IDs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="admin-topbar-right">
            <span className="admin-notif">🔔</span>
            <span className="admin-badge">{school?.name || 'My School'}</span>
          </div>
        </header>

        <div className="admin-content">
          {/* Message Bar */}
          {message.text && (
            <div className={`admin-message admin-message-${message.type}`}>
              <span>{message.text}</span>
              <button onClick={() => setMessage({ type: '', text: '' })}>✕</button>
            </div>
          )}

          {/* ===== OVERVIEW TAB ===== */}
          {activeTab === 'overview' && stats && (
            <div className="tab-panel">
              <div className="welcome-card">
                <h1>Welcome back, {user?.fullName?.split(' ')[0]}!</h1>
                <p>Manage your school's financial ecosystem from one place.</p>
              </div>

              <div className="stat-cards">
                <div className="stat-card">
                  <div className="stat-icon" style={{background: '#dbeafe'}}>🎓</div>
                  <div className="stat-info">
                    <span className="stat-number">{stats.totalStudents}</span>
                    <span className="stat-label">Students</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{background: '#fef3c7'}}>🏦</div>
                  <div className="stat-info">
                    <span className="stat-number">{stats.totalBankStaff}</span>
                    <span className="stat-label">Bank Staff</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{background: '#ede9fe'}}>💼</div>
                  <div className="stat-info">
                    <span className="stat-number">{stats.totalAccountants}</span>
                    <span className="stat-label">Accountants</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{background: '#d1fae5'}}>💰</div>
                  <div className="stat-info">
                    <span className="stat-number">{stats.totalFeesPaid.toLocaleString()} FCFA</span>
                    <span className="stat-label">Collected</span>
                  </div>
                </div>
              </div>

              <div className="fin-cards">
                <div className="fin-card fin-card-total">
                  <h3>Total Fees Expected</h3>
                  <p className="fin-amount">{stats.totalFees.toLocaleString()} FCFA</p>
                </div>
                <div className="fin-card fin-card-paid">
                  <h3>Total Collected</h3>
                  <p className="fin-amount">{stats.totalFeesPaid.toLocaleString()} FCFA</p>
                </div>
                <div className="fin-card fin-card-balance">
                  <h3>Outstanding Balance</h3>
                  <p className="fin-amount">{stats.totalBalance.toLocaleString()} FCFA</p>
                </div>
                <div className="fin-card fin-card-pending">
                  <h3>Pending Verification</h3>
                  <p className="fin-amount">{stats.pendingPayments}</p>
                </div>
              </div>
            </div>
          )}

          {/* ===== ADD STUDENT TAB ===== */}
          {activeTab === 'add-student' && (
            <div className="tab-panel">
              <div className="section-header">
                <h2>Register New Student</h2>
                <p>An 8-character password will be auto-generated and sent to the student's email.</p>
              </div>
              <div className="form-card">
                <form onSubmit={handleRegisterStudent}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" required placeholder="John Doe"
                        value={newStudent.fullName}
                        onChange={(e) => setNewStudent({...newStudent, fullName: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input type="email" required placeholder="student@univ.edu"
                        value={newStudent.email}
                        onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Matricule / Student ID</label>
                      <input type="text" required placeholder="FE23A456"
                        value={newStudent.matricule}
                        onChange={(e) => setNewStudent({...newStudent, matricule: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Total Fees (FCFA)</label>
                      <input type="number" required placeholder="500000" min="0"
                        value={newStudent.totalFees}
                        onChange={(e) => setNewStudent({...newStudent, totalFees: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Department</label>
                      <input type="text" required placeholder="Software Engineering"
                        value={newStudent.department}
                        onChange={(e) => setNewStudent({...newStudent, department: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Level / Class</label>
                      <input type="text" required placeholder="Level 300"
                        value={newStudent.studentClass}
                        onChange={(e) => setNewStudent({...newStudent, studentClass: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-notice">
                    🔑 Default password: <strong>00000</strong> — Students can change it on first login.
                  </div>
                  <button type="submit" className="btn-primary-blue" disabled={formLoading}>
                    {formLoading ? 'Registering...' : 'Register Student (Default: 00000)'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ===== STUDENTS TAB ===== */}
          {activeTab === 'students' && (
            <div className="tab-panel">
              <div className="section-header">
                <div>
                  <h2>All Students</h2>
                  <p>{activeStudents.length} active · {students.length} total</p>
                </div>
                <div className="filter-group">
                  <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                    <option value="">All Levels</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Status</option>
                    <option value="fully-paid">Fully Paid</option>
                    <option value="partial">Partial</option>
                    <option value="no-payment">No Payment</option>
                  </select>
                </div>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Matricule</th>
                      <th>Department</th>
                      <th>Level</th>
                      <th>Fees</th>
                      <th>Paid</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr><td colSpan="9" className="empty-row">No students found. Register one to get started.</td></tr>
                    ) : (
                      students.map(s => {
                        const balance = (s.totalFees || 0) - (s.feesPaid || 0);
                        return (
                          <tr key={s._id}>
                            <td className="cell-name">{s.fullName}</td>
                            <td className="cell-muted">{s.matricule}</td>
                            <td className="cell-muted">{s.department || '-'}</td>
                            <td className="cell-muted">{s.studentClass}</td>
                            <td className="cell-amount">{(s.totalFees || 0).toLocaleString()}</td>
                            <td className="cell-amount cell-green">{(s.feesPaid || 0).toLocaleString()}</td>
                            <td className={`cell-amount ${balance > 0 ? 'cell-red' : 'cell-green'}`}>{balance.toLocaleString()}</td>
                            <td>
                              <span className={`status-badge ${s.isActive ? 'status-active' : 'status-inactive'}`}>
                                {s.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              {s.isActive && (
                                <button className="btn-sm btn-danger-outline" onClick={() => handleDeactivateStudent(s._id)}>
                                  Deactivate
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== BANK STAFF TAB ===== */}
          {activeTab === 'bank-staff' && (
            <div className="tab-panel">
              <div className="section-header">
                <h2>Bank Staff Management</h2>
                <p>Register new bank staff. Credentials are auto-emailed.</p>
              </div>

              <div className="form-card">
                <h3 className="form-card-title">Register Bank Staff</h3>
                <form onSubmit={handleRegisterBankStaff}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" required placeholder="Jane Doe"
                        value={newBankStaff.fullName}
                        onChange={(e) => setNewBankStaff({...newBankStaff, fullName: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input type="email" required placeholder="staff@bank.com"
                        value={newBankStaff.email}
                        onChange={(e) => setNewBankStaff({...newBankStaff, email: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Staff ID</label>
                      <input type="text" required placeholder="BANK-001"
                        value={newBankStaff.staffId}
                        onChange={(e) => setNewBankStaff({...newBankStaff, staffId: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Bank Branch</label>
                      <input type="text" required placeholder="Buea Branch"
                        value={newBankStaff.bankBranch}
                        onChange={(e) => setNewBankStaff({...newBankStaff, bankBranch: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-notice">
                    🔑 Default password: <strong>12345</strong> — Staff can change it on first login.
                  </div>
                  <button type="submit" className="btn-primary-blue" disabled={bankFormLoading}>
                    {bankFormLoading ? 'Registering...' : 'Register Bank Staff (Default: 12345)'}
                  </button>
                </form>
              </div>

              <div className="table-wrap" style={{marginTop: '32px'}}>
                <h3 style={{marginBottom: '16px', color: '#0d233a'}}>Registered Bank Staff ({bankStaff.length})</h3>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Staff ID</th>
                      <th>Branch</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bankStaff.length === 0 ? (
                      <tr><td colSpan="6" className="empty-row">No bank staff registered.</td></tr>
                    ) : (
                      bankStaff.map(staff => (
                        <tr key={staff._id}>
                          <td className="cell-name">{staff.fullName}</td>
                          <td className="cell-muted">{staff.staffId}</td>
                          <td className="cell-muted">{staff.bankBranch}</td>
                          <td className="cell-muted">{staff.email}</td>
                          <td>
                            <span className={`status-badge ${staff.isActive ? 'status-active' : 'status-inactive'}`}>
                              {staff.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            {staff.isActive && (
                              <button className="btn-sm btn-danger-outline" onClick={() => handleDeactivateBankStaff(staff._id)}>
                                Deactivate
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== ACCOUNTANTS TAB ===== */}
          {activeTab === 'accountants' && (
            <div className="tab-panel">
              <div className="section-header">
                <h2>Accountant Management</h2>
                <p>Register other accountants. They can only login (you control account creation).</p>
              </div>

              <div className="form-card">
                <h3 className="form-card-title">Register Accountant</h3>
                <form onSubmit={handleRegisterAccountant}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" required placeholder="Mark Spencer"
                        value={newAccountant.fullName}
                        onChange={(e) => setNewAccountant({...newAccountant, fullName: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input type="email" required placeholder="accountant@school.edu"
                        value={newAccountant.email}
                        onChange={(e) => setNewAccountant({...newAccountant, email: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Staff ID</label>
                      <input type="text" required placeholder="ACC-002"
                        value={newAccountant.staffId}
                        onChange={(e) => setNewAccountant({...newAccountant, staffId: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Office / Department</label>
                      <input type="text" required placeholder="Finance Office"
                        value={newAccountant.office}
                        onChange={(e) => setNewAccountant({...newAccountant, office: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-notice">
                    🔑 Default password: <strong>12345</strong> — Accountants can change it on first login.
                  </div>
                  <button type="submit" className="btn-primary-blue" disabled={accFormLoading}>
                    {accFormLoading ? 'Registering...' : 'Register Accountant (Default: 12345)'}
                  </button>
                </form>
              </div>

              <div className="table-wrap" style={{marginTop: '32px'}}>
                <h3 style={{marginBottom: '16px', color: '#0d233a'}}>Registered Accountants ({accountants.length})</h3>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Staff ID</th>
                      <th>Office</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accountants.length === 0 ? (
                      <tr><td colSpan="6" className="empty-row">No accountants registered.</td></tr>
                    ) : (
                      accountants.map(acc => (
                        <tr key={acc._id}>
                          <td className="cell-name">{acc.fullName}</td>
                          <td className="cell-muted">{acc.staffId}</td>
                          <td className="cell-muted">{acc.office || '-'}</td>
                          <td className="cell-muted">{acc.email}</td>
                          <td>
                            <span className={`status-badge ${acc.isHeadAccountant ? 'status-primary' : 'status-info'}`}>
                              {acc.isHeadAccountant ? 'Head Accountant' : 'Accountant'}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${acc.isActive ? 'status-active' : 'status-inactive'}`}>
                              {acc.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== PAYMENTS TAB ===== */}
          {activeTab === 'payments' && (
            <div className="tab-panel">
              <div className="section-header">
                <h2>All Payments</h2>
                <p>{payments.length} total payment records.</p>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Matricule</th>
                      <th>Department</th>
                      <th>Amount</th>
                      <th>Bank Staff</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr><td colSpan="7" className="empty-row">No payments recorded.</td></tr>
                    ) : (
                      payments.map(p => (
                        <tr key={p._id}>
                          <td className="cell-muted">{new Date(p.paymentDate).toLocaleDateString()}</td>
                          <td className="cell-name">{p.studentName}</td>
                          <td className="cell-muted">{p.matricule}</td>
                          <td className="cell-muted">{p.department || '-'}</td>
                          <td className="cell-amount cell-green">{p.amount.toLocaleString()} FCFA</td>
                          <td className="cell-muted">{p.bankStaffName || '-'}</td>
                          <td>
                            <span className={`status-badge ${p.verifiedByAccountant ? 'status-verified' : 'status-pending'}`}>
                              {p.verifiedByAccountant ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
