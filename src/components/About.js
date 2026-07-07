import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-container">
      <div className="about-hero">
        <h1>About UniPay</h1>
        <p>Revolutionizing School Fee Management through Digital Innovation.</p>
      </div>

      <div className="about-content">
        <section className="mission-section">
          <h2>Our Mission</h2>
          <p>
            UniPay was developed to bridge the gap between physical bank payments and digital school records. 
            Our goal is to eliminate long wait times at the bursar's office by providing students with 
            real-time tracking of their financial status.
          </p>
        </section>

        <div className="features-grid">
          <div className="feature-item">
            <h3>Instant Verification</h3>
            <p>Direct integration between bank staff uploads and student dashboards.</p>
          </div>
          <div className="feature-item">
            <h3>Digital Receipts</h3>
            <p>Lose the paper, keep the proof. Access your payment history 24/7.</p>
          </div>
          <div className="feature-item">
            <h3>AI Integration</h3>
            <p>Using OCR technology to scan bank slips and reduce manual data entry errors.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;