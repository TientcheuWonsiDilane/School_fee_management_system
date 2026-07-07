import React from 'react';
import { Link } from 'react-router-dom';
import './Body.css';

const Body = () => {
  return (
    <main className="landing-body">
      
      {/* Section 1: Hero Banner Header with Inline Background Image */}
      <section 
        className="hero-banner"
        style={{ 
          backgroundImage: `linear-gradient(rgba(13, 35, 58, 0.45), rgba(13, 35, 58, 0.45)), url('/hero-students.jpg')` 
        }}
      >
        <div className="hero-banner-content">
          <span className="sub-heading">ABOUT PAYSCHOOL</span>
          <h1>Built so no payment<br />ever gets lost in transit.</h1>
          <p>
            We believe paying school fees should feel as instant as sending a text 
            message — for the parent at the bank, the accountant at the school, and 
            the student in class.
          </p>
        </div>
      </section>

      {/* Section 2: Our Story */}
      <section className="our-story">
        <div className="story-container">
          <div className="story-image-wrapper">
            <img 
              src="/student-phone.jpg" 
              alt="Student tracking payments on smartphone" 
              className="story-img"
            />
          </div>
          <div className="story-text">
            <h2>Our story</h2>
            <p>
              PaySchool was born from a simple frustration: parents would queue at the 
              bank, pay fees, and the school would still mark the student as owing — 
              sometimes for weeks. Receipts got lost. Phone calls were made. Students 
              were sent home.
            </p>
            <p>
              We built a platform where the bank, the school's finance office, and the 
              student all see the same payment at the same moment. One source of 
              truth, updated live.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Value Proposition / Features Grid */}
      <section className="core-values">
        <div className="values-header">
          <h2>What we stand for</h2>
        </div>
        
        <div className="values-grid">
          {/* Transparency */}
          <div className="value-card">
            <div className="value-icon transparency-icon">
              <span role="img" aria-label="transparency">🎯</span>
            </div>
            <h3>Transparency</h3>
            <p>Every payment, visible to everyone who needs to see it — instantly.</p>
          </div>

          {/* Empathy */}
          <div className="value-card">
            <div className="value-icon empathy-icon">
              <span role="img" aria-label="empathy">🤍</span>
            </div>
            <h3>Empathy</h3>
            <p>We design for the parent in line at the bank and the student waiting at home.</p>
          </div>

          {/* Trust */}
          <div className="value-card">
            <div className="value-icon trust-icon">
              <span role="img" aria-label="trust">👥</span>
            </div>
            <h3>Trust</h3>
            <p>Bank-grade security and role-based access keep everyone's data safe.</p>
          </div>
        </div>
      </section>

      {/* Section 4: Call to Action (CTA) */}
      <section className="cta-section">
        <h2>Want to bring PaySchool to your school?</h2>
        <div className="cta-buttons">
          <Link to="/contact" className="btn-contact">
            Contact us <span className="arrow">→</span>
          </Link>
          <Link to="/select-role" className="btn-get-started">
            Get started
          </Link>
        </div>
      </section>

    </main>
  );
};

export default Body;