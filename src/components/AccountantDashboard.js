import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { paymentAPI, adminAPI } from '../services/api';
import './AccountantDashboard.css';

const AccountantDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Lists for filter dropdowns
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [stats, setStats] = useState({
    totalPayments: 0,
    verifiedPayments: 0,
    pendingPayments: 0,
    totalAmount: 0
  });

  const loadPayments = useCallback(async (classVal = '', deptVal = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (classVal) params.set('studentClass', classVal);
      if (deptVal) params.set('department', deptVal);
      const qs = params.toString();
      const data = await paymentAPI.getAllPayments(qs ? `?${qs}` : '');
      setPayments(data.payments);

      const uniqueClasses = [...new Set(data.payments.map(p => p.studentClass).filter(Boolean))];
      const uniqueDepts = [...new Set(data.payments.map(p => p.department).filter(Boolean))];
      setClasses(uniqueClasses);
      setDepartments(uniqueDepts);

      const totalAmount = data.payments.reduce((sum, p) => sum + p.amount, 0);
      setStats({
        totalPayments: data.count,
        verifiedPayments: data.payments.filter(p => p.verifiedByAccountant).length,
        pendingPayments: data.payments.filter(p => !p.verifiedByAccountant).length,
        totalAmount
      });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load payments: ' + err.message });
    } finally {
      setLoading(false);
    }
  }, []);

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
    } catch (err) {
      // students may not load
    }
  }, [searchQuery, classFilter, deptFilter, statusFilter]);

  useEffect(() => {
    loadPayments();
    loadStudents();
  }, [loadPayments, loadStudents]);

  const handleFilterPayments = (classVal, deptVal) => {
    setClassFilter(classVal);
    setDeptFilter(deptVal);
    loadPayments(classVal, deptVal);
    loadStudents();
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'students') loadStudents();
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, loadStudents]);

  const handleVerifyPayment = async (paymentId) => {
    try {
      await paymentAPI.verifyPayment(paymentId);
      setMessage({ type: 'success', text: 'Payment verified successfully!' });
      loadPayments(classFilter, deptFilter);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const downloadReceipt = (paymentId) => {
    const token = localStorage.getItem('token');
    window.open(paymentAPI.getReceiptUrl(paymentId) + `?token=${token}`, '_blank');
  };

  const totalStudents = students.length;
  const fullyPaid = students.filter(s => s.totalFees > 0 && s.feesPaid >= s.totalFees).length;
  const partialPaid = students.filter(s => s.totalFees > 0 && s.feesPaid > 0 && s.feesPaid < s.totalFees).length;
  const totalSchoolFees = students.reduce((sum, s) => sum + (s.totalFees || 0), 0);
  const totalSchoolPaid = students.reduce((sum, s) => sum + (s.feesPaid || 0), 0);

  return (
    <div className="dashboard-wrapper">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">UP</div>
          <h2>UniPay<span>Finance</span></h2>
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}>
              📊 Overview
            </li>
            <li className={`nav-item ${activeTab === 'payments' ? 'active' : ''}`}
                onClick={() => { setActiveTab('payments'); loadPayments(classFilter, deptFilter); }}>
              💳 Payments
            </li>
            <li className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
                onClick={() => { setActiveTab('students'); loadStudents(); }}>
              👥 Students
            </li>
          </ul>
        </nav>

        {/* Sidebar Filters */}
        {(activeTab === 'payments' || activeTab === 'students') && (
          <div className="sidebar-filters">
            <h4>Filters</h4>
            <select value={deptFilter} onChange={(e) => handleFilterPayments(classFilter, e.target.value)}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={classFilter} onChange={(e) => handleFilterPayments(e.target.value, deptFilter)}>
              <option value="">All Levels</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {activeTab === 'students' && (
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); }}>
                <option value="">All Status</option>
                <option value="fully-paid">Fully Paid</option>
                <option value="partial">Partial</option>
                <option value="no-payment">No Payment</option>
              </select>
            )}
          </div>
        )}

        <div className="sidebar-footer">
          <p style={{color: '#94a3b8'}}>{user?.office || 'Accountant'}</p>
          <p style={{color: '#10b981'}}>Connected ✓</p>
        </div>
      </aside>

      <main className="main-panel">
        <header className="panel-header">
          <div className="header-search">
            <input
              type="text"
              placeholder="Search students, matricules..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <div className="header-tools">
            <div className="notification-bell">🔔</div>
            <div className="user-profile" style={{background: '#10b981'}}>
              {user?.fullName?.split(' ').map(n => n[0]).join('') || 'AC'}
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

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="tab-content">
              <div className="welcome-banner">
                <h1>Financial Intelligence Center</h1>
                <p>Real-time oversight of university revenue and student liabilities.</p>
              </div>

              <div className="stats-grid">
                <div className="stat-glass-card">
                  <span className="stat-label">Total Revenue Collected</span>
                  <h2 className="stat-value">{totalSchoolPaid.toLocaleString()} FCFA</h2>
                  <span className="stat-trend up">Across {totalStudents} students</span>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Total Payments Recorded</span>
                  <h2 className="stat-value">{stats.totalPayments}</h2>
                  <span className="stat-trend up">{stats.verifiedPayments} verified</span>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Pending Verification</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#f43f5e', background: 'none', color: '#f43f5e' }}>
                    {stats.pendingPayments}
                  </h2>
                  <span className="stat-trend" style={{color: '#f43f5e'}}>Action Required</span>
                </div>
              </div>

              <div className="stats-grid" style={{gridTemplateColumns: 'repeat(2, 1fr)'}}>
                <div className="stat-glass-card">
                  <span className="stat-label">Fully Paid Students</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#34d399', background: 'none', color: '#34d399' }}>
                    {fullyPaid}
                  </h2>
                  <span className="stat-trend up">out of {totalStudents}</span>
                </div>
                <div className="stat-glass-card">
                  <span className="stat-label">Amount Still Owed</span>
                  <h2 className="stat-value" style={{ WebkitTextFillColor: '#fbbf24', background: 'none', color: '#fbbf24' }}>
                    {(totalSchoolFees - totalSchoolPaid).toLocaleString()} FCFA
                  </h2>
                  <span className="stat-trend">{partialPaid} partial payers</span>
                </div>
              </div>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <div className="tab-content">
              <div className="content-header">
                <div>
                  <h2>Payment Transactions</h2>
                  <p>Manage and verify student payments.</p>
                </div>
              </div>

              <div className="table-container">
                <table className="custom-table detailed">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Matricule</th>
                      <th>Department</th>
                      <th>Level</th>
                      <th>Amount</th>
                      <th>Bank Staff</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="9" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>Loading payments...</td></tr>
                    ) : payments.length === 0 ? (
                      <tr><td colSpan="9" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>No payments found.</td></tr>
                    ) : (
                      payments.map(p => (
                        <tr key={p._id}>
                          <td style={{color: '#94a3b8', whiteSpace: 'nowrap'}}>
                            {new Date(p.paymentDate).toLocaleDateString()}
                          </td>
                          <td><span className="s-name">{p.studentName}</span></td>
                          <td style={{color: '#94a3b8'}}>{p.matricule}</td>
                          <td style={{color: '#94a3b8'}}>{p.department || '-'}</td>
                          <td style={{color: '#94a3b8'}}>{p.studentClass || '-'}</td>
                          <td className="amount-cell" style={{color: '#34d399'}}>
                            {p.amount.toLocaleString()} FCFA
                          </td>
                          <td style={{color: '#94a3b8'}}>{p.bankStaffName || '-'}</td>
                          <td>
                            <span className={`badge ${p.verifiedByAccountant ? 'badge-verified' : 'badge-pending'}`}>
                              {p.verifiedByAccountant ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <div className="action-row">
                              {!p.verifiedByAccountant && (
                                <button className="btn-verify" onClick={() => handleVerifyPayment(p._id)}>
                                  ✓ Verify
                                </button>
                              )}
                              <button className="btn-pdf" onClick={() => downloadReceipt(p._id)}>
                                📄 Receipt
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="tab-content">
              <div className="content-header">
                <div>
                  <h2>Student Financial Records</h2>
                  <p>{students.length} student{students.length !== 1 ? 's' : ''} found.</p>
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
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr><td colSpan="8" style={{textAlign: 'center', padding: '48px', color: '#94a3b8'}}>No students found.</td></tr>
                    ) : (
                      students.map(s => {
                        const balance = (s.totalFees || 0) - (s.feesPaid || 0);
                        const status = balance <= 0 ? 'Fully Paid' : (s.feesPaid > 0 ? 'Partial' : 'No Payment');
                        const statusClass = status === 'Fully Paid' ? 'badge-success' : status === 'Partial' ? 'badge-warning' : 'badge-danger';
                        return (
                          <tr key={s._id}>
                            <td><span className="s-name">{s.fullName}</span></td>
                            <td style={{color: '#94a3b8'}}>{s.matricule}</td>
                            <td style={{color: '#94a3b8'}}>{s.department || '-'}</td>
                            <td style={{color: '#94a3b8'}}>{s.studentClass}</td>
                            <td className="amount-cell">{(s.totalFees || 0).toLocaleString()}</td>
                            <td className="amount-cell" style={{color: '#34d399'}}>{(s.feesPaid || 0).toLocaleString()}</td>
                            <td className="amount-cell" style={{color: balance > 0 ? '#f43f5e' : '#34d399'}}>
                              {balance.toLocaleString()}
                            </td>
                            <td><span className={`badge ${statusClass}`}>{status}</span></td>
                          </tr>
                        );
                      })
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

export default AccountantDashboard;
