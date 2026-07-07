import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { paymentAPI } from '../services/api';
import FaqChatbot from './FaqChatbot';
import './StudentPortal.css';

const StudentPortal = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, [user]);

  const loadPayments = async () => {
    if (!user?.matricule) return;
    try {
      const data = await paymentAPI.getStudentPayments(user.matricule);
      setPayments(data.payments || []);
    } catch (err) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalPaid = user?.feesPaid || 0;
  const totalFees = user?.totalFees || 0;
  const balance = Math.max(0, totalFees - totalPaid);

  const downloadReceipt = (paymentId) => {
    const token = localStorage.getItem('token');
    window.open(paymentAPI.getReceiptUrl(paymentId) + `?token=${token}`, '_blank');
  };

  return (
    <>
      <div className="portal-container">
        <div className="portal-header">
          <h1>Welcome, {user?.fullName || 'Student'} 👋</h1>
          <p>Matricule: <strong>{user?.matricule || 'N/A'}</strong> | {user?.studentClass || ''}</p>
        </div>

        <div className="portal-stats">
          <div className="stat-card">
            <span>Total Tuition</span>
            <h3>{totalFees.toLocaleString()} FCFA</h3>
          </div>
          <div className="stat-card paid">
            <span>Total Paid</span>
            <h3>{totalPaid.toLocaleString()} FCFA</h3>
          </div>
          <div className="stat-card balance">
            <span>Balance Due</span>
            <h3>{balance.toLocaleString()} FCFA</h3>
          </div>
        </div>

        <div className="history-section">
          <h2>Payment History</h2>
          {loading ? (
            <p style={{color: '#64748b', textAlign: 'center', padding: '40px'}}>Loading payment history...</p>
          ) : payments.length === 0 ? (
            <div style={{textAlign: 'center', padding: '60px 20px', color: '#94a3b8'}}>
              <p style={{fontSize: '1.2rem', marginBottom: '10px'}}>No payment records found.</p>
              <p>Payments made through the bank will appear here.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Amount</th>
                    <th>Bank</th>
                    <th>Status</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p._id}>
                      <td>{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td>{p.bankRef}</td>
                      <td style={{fontWeight: 700}}>{p.amount.toLocaleString()} FCFA</td>
                      <td>{p.bankBranch || '-'}</td>
                      <td>
                        <span className={`status-tag ${p.verifiedByAccountant ? '' : 'pending'}`} style={{
                          background: p.verifiedByAccountant ? '#dcfce7' : '#fef3c7',
                          color: p.verifiedByAccountant ? '#166534' : '#92400e'
                        }}>
                          {p.verifiedByAccountant ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="download-btn"
                          onClick={() => downloadReceipt(p._id)}
                        >
                          📄 Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* FAQ Chatbot - fixed position, outside container */}
      <FaqChatbot user={user} />
    </>
  );
};

export default StudentPortal;
