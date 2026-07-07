import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI, authAPI, paymentAPI } from '../services/api';
import './AccountantDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [bankStaff, setBankStaff] = useState([]);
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

  useEffect(() => {
    loadDashboard();
    loadStudents();
    loadBankStaff();
    loadPayments();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await adminAPI.getDashboard();
      setStats(data.stats);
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
      setMessage({ type: 'success', text: `Student ${newStudent.fullName} registered successfully with password 000000` });
      setNewStudent({ fullName: '', email: '', matricule: '', department: '', studentClass: '', totalFees: '' });
      loadStudents();
      loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setFormLoading(false);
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
    <div className="dashboard-wrapper">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon" style={{background: 'linear-gradient(135deg, #f43f5e, #3b82f6)'}}>HA</div>
          <h2>UniPay<span>Admin</span></h2>
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Dashboard</li>
            <li className={`nav-item ${activeTab === 'register' ? 'active' : ''}`} onClick={() => setActiveTab('register')}>➕ Add Student</li>
            <li className={`nav-item ${activeTab === 'students' ? 'active' : ''}`} onClick={() => { setActiveTab('students'); loadStudents(); }}>👥 Students</li>
            <li className={`nav-item ${activeTab === 'bank-staff' ? 'active' : ''}`} onClick={() => setActiveTab('bank-staff')}>🏦 Bank Staff</li>
            <li className={`nav-item ${activeTab === 'payments' ? 'active' : ''}`} onClick={() => setActiveTab('payments')}>💳 Payments</li>
          </ul>
        </nav>

        {/* Sidebar Filters for students */}
        {activeTab === 'students' && (
          <div className="sidebar-filters">
            <h4>Filters</h4>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setTimeout(() => loadStudents(), 0); }}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setTimeout(() => loadStudents(), 0); }}>
              <option value="">All Levels</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setTimeout(() => loadStudents(), 0); }}>
              <option value="">All Status</option>
              <option value="fully-paid">Fully Paid</option>
              <option value="partial">Partial</option>
              <option value="no-payment">No Payment</option>
            </select>
          </div>
        )}

        <div className="sidebar-footer">
          <p style={{color: '#94a3b8', fontSize: '0.8rem'}}>Head Accountant</p>
          <p style={{color: '#10b981', fontSize: '0.8rem'}}>{user?.email}</p>
        </div>
      </aside>

      <main className="main-panel">
        <header className="panel-header">
          <div className="header-search">
            <input
              type="text"
              placeholder="Search students, IDs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="header-tools">
            <div className="notification-bell">🔔</div>
            <div className="user-profile" style={{background: '#f43f5e'}}>
              {user?.fullName?.split(' ').map(n => n[0]).join('') || 'HA'}
            </div>
          </div>
        </header>

        <section className="content-body">
          {message.text && (
            <div className={`message-bar ${message.type}`}>
              <span>{message.text}</span>
              <button onClick={() => setMessage({ type: '', text: '' })}>✕</button>
            </div>
          )}

          {/* Overview Dashboard */}
          {activeTab === 'overview' && stats && (
            <div className="tab-content">
              <div className="welcome-banner">
                <h1>School Administration Dashboard</h1>
                <p>Full oversight of the school fee management system.</p>
              </div>
              <div className="stats-grid">
                <div className="stat-glass-card">
                  <span className="stat-label">Total Students</span>
                  <h2 className="stat-value">{stats.totalStudents}</h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Bank Staff</span>
                  <h2 className="stat-value">{stats.totalBankStaff}</h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Accountants</span>
                  <h2 className="stat-value">{stats.totalAccountants}</h2>
                </div>
              </div>
              <div className="stats-grid">
                <div className="stat-glass-card">
                  <span className="stat-label">Total Fees Expected</span>
                  <h2 className="stat-value">{stats.totalFees.toLocaleString()} FCFA</h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Total Collected</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#34d399', background: 'none', color: '#34d399' }}>
                    {stats.totalFeesPaid.toLocaleString()} FCFA
                  </h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Outstanding Balance</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#f43f5e', background: 'none', color: '#f43f5e' }}>
                    {stats.totalBalance.toLocaleString()} FCFA
                  </h2>
                </div>
              </div>
              <div className="stats-grid">
                <div className="stat-glass-card">
                  <span className="stat-label">Total Payments</span>
                  <h2 className="stat-value">{stats.totalPayments}</h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Verified</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#34d399', background: 'none', color: '#34d399' }}>
                    {stats.verifiedPayments}
                  </h2>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Pending</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#f43f5e', background: 'none', color: '#f43f5e' }}>
                    {stats.pendingPayments}
                  </h2>
                </div>
              </div>
            </div>
          )}

          {/* Register Student */}
          {activeTab === 'register' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Register New Student</h2>
                <p>Students are registered by the school administration. Default password is <strong>000000</strong>.</p>
              </div>

              <div className="table-container" style={{padding: '40px', maxWidth: '720px'}}>
                <form onSubmit={handleRegisterStudent}>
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

                  <div className="form-group">
                    <label>Matricule / Student ID</label>
                    <input type="text" required placeholder="FE23A456"
                      value={newStudent.matricule}
                      onChange={(e) => setNewStudent({...newStudent, matricule: e.target.value})} />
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

                  <div className="form-group">
                    <label>Total Fees (FCFA)</label>
                    <input type="number" required placeholder="500000" min="0"
                      value={newStudent.totalFees}
                      onChange={(e) => setNewStudent({...newStudent, totalFees: e.target.value})} />
                  </div>

                  <button type="submit" className="btn-primary" disabled={formLoading} style={{marginTop: '8px'}}>
                    {formLoading ? 'Registering...' : 'Register Student (Password: 000000)'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Students List */}
          {activeTab === 'students' && (
            <div className="tab-content">
              <div className="content-header">
                <div>
                  <h2>All Students</h2>
                  <p>{activeStudents.length} active · {students.length} total registered</p>
                </div>
              </div>

              <div className="table-container">
                <table className="custom-table detailed">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Matricule</th>
                      <th>Department</th>
                      <th>Level</th>
                      <th>Total Fees</th>
                      <th>Paid</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr><td colSpan="9" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>No students found.</td></tr>
                    ) : (
                      students.map(s => {
                        const balance = (s.totalFees || 0) - (s.feesPaid || 0);
                        return (
                          <tr key={s._id}>
                            <td><span className="s-name">{s.fullName}</span></td>
                            <td style={{color: '#94a3b8'}}>{s.matricule}</td>
                            <td style={{color: '#94a3b8'}}>{s.department || '-'}</td>
                            <td style={{color: '#94a3b8'}}>{s.studentClass}</td>
                            <td className="amount-cell">{(s.totalFees || 0).toLocaleString()}</td>
                            <td className="amount-cell" style={{color: '#34d399'}}>{(s.feesPaid || 0).toLocaleString()}</td>
                            <td className="amount-cell" style={{color: balance > 0 ? '#f43f5e' : '#34d399'}}>{balance.toLocaleString()}</td>
                            <td>
                              <span className={`badge ${s.isActive ? 'badge-active' : 'badge-inactive'}`}>
                                {s.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              {s.isActive && (
                                <button className="btn-danger" onClick={() => handleDeactivateStudent(s._id)}>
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

          {/* Bank Staff */}
          {activeTab === 'bank-staff' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Bank Staff Management</h2>
                <p>{bankStaff.length} registered bank staff.</p>
              </div>

              <div className="table-container">
                <table className="custom-table detailed">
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
                      <tr><td colSpan="6" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>No bank staff registered.</td></tr>
                    ) : (
                      bankStaff.map(staff => (
                        <tr key={staff._id}>
                          <td><span className="s-name">{staff.fullName}</span></td>
                          <td style={{color: '#94a3b8'}}>{staff.staffId}</td>
                          <td style={{color: '#94a3b8'}}>{staff.bankBranch}</td>
                          <td style={{color: '#94a3b8'}}>{staff.email}</td>
                          <td>
                            <span className={`badge ${staff.isActive ? 'badge-active' : 'badge-inactive'}`}>
                              {staff.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            {staff.isActive && (
                              <button className="btn-danger" onClick={() => handleDeactivateBankStaff(staff._id)}>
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

          {/* Payments */}
          {activeTab === 'payments' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>All Payments</h2>
                <p>{payments.length} total payment records.</p>
              </div>

              <div className="table-container">
                <table className="custom-table detailed">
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
                      <tr><td colSpan="7" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>No payments recorded.</td></tr>
                    ) : (
                      payments.map(p => (
                        <tr key={p._id}>
                          <td style={{color: '#94a3b8'}}>{new Date(p.paymentDate).toLocaleDateString()}</td>
                          <td><span className="s-name">{p.studentName}</span></td>
                          <td style={{color: '#94a3b8'}}>{p.matricule}</td>
                          <td style={{color: '#94a3b8'}}>{p.department || '-'}</td>
                          <td className="amount-cell" style={{color: '#34d399'}}>{p.amount.toLocaleString()} FCFA</td>
                          <td style={{color: '#94a3b8'}}>{p.bankStaffName || '-'}</td>
                          <td>
                            <span className={`badge ${p.verifiedByAccountant ? 'badge-verified' : 'badge-pending'}`}>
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
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
