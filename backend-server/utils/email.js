import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For development, use Ethereal (fake SMTP) or console-based logging
  // In production, replace with real SMTP credentials
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // Fallback: log to console (development mode)
  return null;
};

/**
 * Send an email with login credentials
 * @param {string} to - recipient email
 * @param {string} fullName - recipient's full name
 * @param {string} role - their role (student, bank, accountant)
 * @param {string} password - auto-generated 8-char password
 */
export const sendCredentialsEmail = async (to, fullName, role, password) => {
  const transporter = createTransporter();

  const roleLabel = role === 'bank' ? 'Bank Staff' : role === 'accountant' ? 'Accountant' : 'Student';
  const subject = `Your ${roleLabel} Account Credentials - UniPay`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background: #f8fafc; border-radius: 12px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #0d233a; font-size: 24px; margin: 0;">UniPay System</h1>
        <p style="color: #64748b;">School Fee Management Portal</p>
      </div>
      <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <h2 style="color: #0d233a; margin: 0 0 10px 0;">Welcome, ${fullName}!</h2>
        <p style="color: #475569; line-height: 1.6;">Your account has been created in the UniPay system. Use the credentials below to log in.</p>
        <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0 0 8px 0; color: #475569;"><strong>Role:</strong> ${roleLabel}</p>
          <p style="margin: 0 0 8px 0; color: #475569;"><strong>Email:</strong> ${to}</p>
          <p style="margin: 0; color: #475569;"><strong>Temporary Password:</strong> <span style="font-family: monospace; font-size: 16px; background: #e2e8f0; padding: 4px 8px; border-radius: 4px; color: #0d233a; font-weight: 700;">${password}</span></p>
        </div>
        <p style="color: #ef4444; font-size: 13px;"><strong>⚠ Important:</strong> Please change your password after first login for security.</p>
        <p style="color: #64748b; font-size: 14px; line-height: 1.5;">Login at: <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/select-role" style="color: #3b82f6;">${process.env.FRONTEND_URL || 'http://localhost:3000'}/select-role</a></p>
      </div>
      <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px;">© ${new Date().getFullYear()} UniPay System. All rights reserved.</p>
    </div>
  `;

  // Try to send email via SMTP
  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"UniPay System" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
      });
      console.log(`✅ Credentials email sent to ${to}`);
      return true;
    } catch (err) {
      console.error(`❌ Failed to send email to ${to}:`, err.message);
      // Fall through to console fallback
    }
  }

  // Fallback: log credentials to console (development)
  console.log('══════════════════════════════════════════════════');
  console.log(`📧 EMAIL (DEV MODE) — would be sent to: ${to}`);
  console.log(`   Role: ${roleLabel}`);
  console.log(`   Password: ${password}`);
  console.log('══════════════════════════════════════════════════');

  return true; // Don't block registration in dev mode
};
