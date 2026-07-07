import React, { useState, useRef, useEffect } from 'react';

const faqData = [
  {
    keywords: ['total fee', 'tuition', 'how much', 'school fee', 'amount', 'fees', 'cost'],
    answer: (user) => `Your total tuition fee is **${(user?.totalFees || 0).toLocaleString()} FCFA**. You have paid **${(user?.feesPaid || 0).toLocaleString()} FCFA**, so your remaining balance is **${Math.max(0, (user?.totalFees || 0) - (user?.feesPaid || 0)).toLocaleString()} FCFA**.`
  },
  {
    keywords: ['balance', 'due', 'owe', 'remaining', 'outstanding', 'debt'],
    answer: (user) => `Your current balance due is **${Math.max(0, (user?.totalFees || 0) - (user?.feesPaid || 0)).toLocaleString()} FCFA**.`
  },
  {
    keywords: ['paid', 'payment', 'history', 'transaction', 'record'],
    answer: () => `You can see all your payment records in the **Payment History** table above. Each entry shows the date, reference number, amount, bank branch, and verification status.`
  },
  {
    keywords: ['receipt', 'download', 'pdf'],
    answer: () => `To download a receipt, click the **📄 PDF** button next to any payment in the Payment History table. The receipt will open as a PDF document with full payment details.`
  },
  {
    keywords: ['verify', 'verification', 'status', 'pending', 'confirmed'],
    answer: () => `Payments show as **Pending** until an accountant verifies them. Once verified, the status changes to **Verified**. This usually happens within a few days. If a payment stays pending for too long, contact the accounting office.`
  },
  {
    keywords: ['bank', 'pay', 'how to pay', 'payment method', 'deposit', 'make payment'],
    answer: () => `To make a payment, visit any partnered bank with your **matricule number** and **student ID**. Make a deposit at the bank counter, and the bank staff will record it in the system. The bank will give you a transaction reference.`
  },
  {
    keywords: ['bank reference', 'bankref', 'ref', 'transaction ref', 'reference number'],
    answer: () => `The **Bank Reference** is the unique transaction number provided by the bank when you make a deposit. You can find it on your bank deposit slip. It appears in your payment history once recorded.`
  },
  {
    keywords: ['matricule', 'student id', 'id number', 'registration number'],
    answer: (user) => `Your **matricule / student ID** is: **${user?.matricule || 'N/A'}**. You need this whenever making payments or contacting support.`
  },
  {
    keywords: ['class', 'level', 'department', 'program'],
    answer: (user) => `You are registered in **${user?.department || user?.studentClass || 'N/A'}**${user?.department && user?.studentClass ? ` — ${user.studentClass}` : ''}.`
  },
  {
    keywords: ['password', 'change password', 'login', 'default password', 'can\'t login'],
    answer: () => `Your default password is **000000**. On first login, you'll be prompted to change it to a new secure password. If you forgot your password, contact the school administration to reset it.`
  },
  {
    keywords: ['contact', 'help', 'support', 'who', 'office', 'accounting'],
    answer: () => `For any issues, contact the **school accounting office** or the **bank branch** where you made your payment. You can also use the **Contact** page on this website.`
  },
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good evening'],
    answer: () => `Hello! 👋 I'm the UniPay assistant. Ask me anything about your fees, payments, receipts, or account.`
  },
  {
    keywords: ['thank', 'thanks'],
    answer: () => `You're welcome! 😊 If you have more questions, just ask.`
  }
];

function findAnswer(query, user) {
  const lower = query.toLowerCase().trim();
  
  // Check for exact match first
  for (const faq of faqData) {
    for (const kw of faq.keywords) {
      if (lower.includes(kw)) {
        return faq.answer(user);
      }
    }
  }
  
  return `I'm not sure about that. Try asking about: **fees, balance, payments, receipts, verification, bank payment, matricule, password, or contact info**.`;
}

const FaqChatbot = ({ user }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hi ${user?.fullName?.split(' ')[0] || 'there'}! 👋 Ask me anything about your school fees.` }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    
    setTimeout(() => {
      const answer = findAnswer(userMsg, user);
      setMessages(prev => [...prev, { role: 'bot', text: answer }]);
    }, 300);
  };

  return (
    <>
      {/* Chat bubble button */}
      <div 
        onClick={() => setOpen(!open)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#10b981',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem',
          boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)',
          zIndex: 1000,
          transition: 'transform 0.2s',
        }}
      >
        {open ? '✕' : '💬'}
      </div>

      {/* Chat window */}
      {open && (
        <div
          style={{
            position: 'fixed',
            bottom: '92px',
            right: '24px',
            width: '360px',
            maxHeight: '520px',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div style={{
            background: '#10b981',
            color: 'white',
            padding: '16px 20px',
            fontWeight: 700,
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span>🤖</span> UniPay Assistant
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            minHeight: '280px',
            maxHeight: '360px',
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
              }}>
                <div style={{
                  padding: '10px 16px',
                  borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: msg.role === 'user' ? '#10b981' : '#f1f5f9',
                  color: msg.role === 'user' ? 'white' : '#1e293b',
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.text.split('**').map((part, j) => 
                    j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} style={{
            display: 'flex',
            borderTop: '1px solid #e2e8f0',
            padding: '12px',
            gap: '8px',
            background: '#f8fafc',
          }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                outline: 'none',
                fontSize: '0.9rem',
              }}
            />
            <button type="submit" style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#10b981',
              color: 'white',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default FaqChatbot;
