import React, { useState } from 'react';
import './About.css';

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="contact-container">
      <div className="contact-card">
        <div className="contact-info">
          <h2>Get in Touch</h2>
          <p>Have issues with your payment verification? Contact the IT support desk.</p>
          <div className="info-item">📍 <span>University Main Campus, Block B</span></div>
          <div className="info-item">📞 <span>+237 6XX XXX XXX</span></div>
          <div className="info-item">✉️ <span>support@unipay.edu</span></div>
        </div>

        <div className="contact-form">
          {submitted ? (
            <div className="success-msg">
              <h3>Message Sent!</h3>
              <p>We will get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Your Name" required />
              <input type="email" placeholder="Your Email" required />
              <textarea placeholder="How can we help you?" rows="5" required></textarea>
              <button type="submit" className="contact-btn">Send Message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;