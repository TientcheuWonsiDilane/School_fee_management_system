import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="footer-container">
        {/* About Section */}
        <div className="footer-section about">
          <h3>UniPay<span>System</span></h3>
          <p>
            A secure and transparent platform for digital school fee 
            management and instant receipt generation.
          </p>
        </div>

        {/* Quick Links Section */}
        <div className="footer-section links">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/select-role">Portals</a></li>
            <li><a href="/contact">Help Center</a></li>
            <li><a href="/about">About Us</a></li>
            <li><a href="#privacy">Privacy Policy</a></li>
          </ul>
        </div>

        {/* Contact Section */}
        <div className="footer-section contact">
          <h4>Contact Us</h4>
          <p>📍 123 University Ave, Education City</p>
          <p>📞 +237 6XX XXX XXX</p>
          <p>✉️ support@unipay.edu</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 UniPay System. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;