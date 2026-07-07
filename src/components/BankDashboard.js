import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { paymentAPI } from '../services/api';
import './BankForm.css';

const BankDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('new-payment');
  const [paymentData, setPaymentData] = useState({
    matricule: '',
    amount: '',
    bankRef: '',
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [transLoading, setTransLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'history') {
      loadTransactions();
    }
  }, [activeTab]);

  const loadTransactions = async () => {
    setTransLoading(true);
    try {
      const data = await paymentAPI.getMyTransactions();
      setTransactions(data.payments);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load transactions: ' + err.message });
    } finally {
      setTransLoading(false);
    }
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      const data = await paymentAPI.create({
        matricule: paymentData.matricule,
        amount: Number(paymentData.amount),
        bankRef: paymentData.bankRef
      });

      setMessage({ type: 'success', text: `Payment recorded! Receipt #: ${data.payment.receiptNumber}` });
      setPaymentData({ matricule: '', amount: '', bankRef: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async (paymentId) => {
    try {
      const token = localStorage.getItem('token');
      const url = paymentAPI.getReceiptUrl(paymentId);
      window.open(url + `?token=${token}`, '_blank');
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to download receipt' });
    }
  };

  return (
    <div className="bank-auth-container" style={{minHeight: '100vh', padding: '40px 20px'}}>
      <div style={{width: '100%', maxWidth: '1000px', margin: '0 auto'}}>
        {/* Header */}
        <div style={{background: 'rgba(255,255,255,0.98)', borderRadius: '24px', padding: '30px', marginBottom: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
            <div>
              <h1 style={{margin: 0, color: '#0f172a', fontSize: '1.8rem'}}>Bank Dashboard</h1>
              <p style={{color: '#64748b', margin: '5px 0 0 0'}}>Welcome, {user?.fullName} | {user?.bankBranch} | Staff ID: {user?.staffId}</p>
            </div>
          </div>

          {/* Tabs */}
          <div style={{display: 'flex', gap: '10px', marginTop: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px'}}>
            <button
              onClick={() => setActiveTab('new-payment')}
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                background: activeTab === 'new-payment' ? '#3b82f6' : '#f1f5f9',
                color: activeTab === 'new-payment' ? 'white' : '#64748b',
                transition: 'all 0.2s'
              }}
            >
              ➕ New Payment
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                background: activeTab === 'history' ? '#3b82f6' : '#f1f5f9',
                color: activeTab === 'history' ? 'white' : '#64748b',
                transition: 'all 0.2s'
              }}
            >
              📋 My Transaction History
            </button>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div style={{
            padding: '15px 20px',
            borderRadius: '12px',
            marginBottom: '20px',
            fontWeight: 600,
            background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: message.type === 'success' ? '#065f46' : '#991b1b'
          }}>
            {message.text}
          </div>
        )}

        {/* New Payment Form */}
        {activeTab === 'new-payment' && (
          <div style={{background: 'rgba(255,255,255,0.98)', borderRadius: '24px', padding: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)'}}>
            <h2 style={{margin: '0 0 5px 0', color: '#0f172a'}}>Record New Payment</h2>
            <p style={{color: '#64748b', marginBottom: '25px'}}>Enter student's deposit slip details. Student must be registered first.</p>

            <form onSubmit={handleCreatePayment}>
              <div className="bank-input-group">
                <label>Student Matricule</label>
                <input
                  type="text"
                  placeholder="FE23A456"
                  value={paymentData.matricule}
                  onChange={(e) => setPaymentData({...paymentData, matricule: e.target.value})}
                  required
                />
              </div>
              <div className="bank-input-group">
                <label>Amount Paid (FCFA)</label>
                <input
                  type="number"
                  placeholder="50000"
                  value={paymentData.amount}
                  onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                  required
                  min="1"
                />
              </div>
              <div className="bank-input-group">
                <label>Bank Transaction Reference</label>
                <input
                  type="text"
                  placeholder="TXN-998-XYZ"
                  value={paymentData.bankRef}
                  onChange={(e) => setPaymentData({...paymentData, bankRef: e.target.value})}
                  required
                />
              </div>
              <button type="submit" className="bank-btn" disabled={loading}>
                {loading ? 'Processing...' : 'Record Payment & Generate Receipt'}
              </button>
            </form>
          </div>
        )}

        {/* Transaction History */}
        {activeTab === 'history' && (
          <div style={{background: 'rgba(255,255,255,0.98)', borderRadius: '24px', padding: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)'}}>
            <h2 style={{margin: '0 0 20px 0', color: '#0f172a'}}>My Transaction History</h2>

            {transLoading ? (
              <p style={{color: '#64748b'}}>Loading transactions...</p>
            ) : transactions.length === 0 ? (
              <div style={{textAlign: 'center', padding: '40px', color: '#94a3b8'}}>
                <p>No transactions recorded yet.</p>
              </div>
            ) : (
              <div style={{overflowX: 'auto'}}>
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                  <thead>
                    <tr style={{borderBottom: '2px solid #e2e8f0'}}>
                      <th style={{padding: '12px 10px', textAlign: 'left', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Date</th>
                      <th style={{padding: '12px 10px', textAlign: 'left', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Student</th>
                      <th style={{padding: '12px 10px', textAlign: 'left', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Matricule</th>
                      <th style={{padding: '12px 10px', textAlign: 'right', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Amount</th>
                      <th style={{padding: '12px 10px', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Status</th>
                      <th style={{padding: '12px 10px', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(tx => (
                      <tr key={tx._id} style={{borderBottom: '1px solid #f1f5f9'}}>
                        <td style={{padding: '14px 10px', color: '#334155'}}>{new Date(tx.paymentDate).toLocaleDateString()}</td>
                        <td style={{padding: '14px 10px', color: '#334155', fontWeight: 600}}>{tx.studentName}</td>
                        <td style={{padding: '14px 10px', color: '#64748b'}}>{tx.matricule}</td>
                        <td style={{padding: '14px 10px', color: '#0f172a', fontWeight: 700, textAlign: 'right'}}>{tx.amount.toLocaleString()} FCFA</td>
                        <td style={{padding: '14px 10px', textAlign: 'center'}}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: tx.verifiedByAccountant ? '#d1fae5' : '#fef3c7',
                            color: tx.verifiedByAccountant ? '#065f46' : '#92400e'
                          }}>
                            {tx.verifiedByAccountant ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td style={{padding: '14px 10px', textAlign: 'center'}}>
                          <button
                            onClick={() => downloadReceipt(tx._id)}
                            style={{
                              background: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              padding: '6px 14px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.8rem'
                            }}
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
        )}
      </div>
    </div>
  );
};

export default BankDashboard;
