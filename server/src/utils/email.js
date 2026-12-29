import nodemailer from 'nodemailer';
import env from '../config/env.js';

/**
 * Create reusable transporter
 */
const createTransporter = () => {
  if (env.NODE_ENV === 'development' && (!env.SMTP_USER || !env.SMTP_PASS)) {
    // In development without SMTP config, log emails to console
    return null;
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === '465',
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
};

const transporter = createTransporter();

/**
 * Send an email
 */
const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.log('📧 [DEV] Email would be sent:');
    console.log(`   To: ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Body: ${html.substring(0, 200)}...`);
    return;
  }

  const mailOptions = {
    from: `"StudyMatch" <${env.SMTP_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Send verification email
 */
export const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;

  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); border-radius: 16px; padding: 40px; text-align: center; color: white;">
        <h1 style="margin: 0 0 10px; font-size: 28px; font-weight: 700;">📚 StudyMatch</h1>
        <p style="margin: 0; font-size: 16px; opacity: 0.9;">AI-Powered Study Group Matcher</p>
      </div>
      <div style="background: #ffffff; border-radius: 16px; padding: 40px; margin-top: 20px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
        <h2 style="color: #1e293b; font-size: 22px; margin: 0 0 16px;">Verify Your Email</h2>
        <p style="color: #64748b; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          Welcome to StudyMatch! Please click the button below to verify your email address and start finding your perfect study partners.
        </p>
        <a href="${verificationUrl}" 
           style="display: inline-block; background: linear-gradient(135deg, #6366f1, #4f46e5); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 15px;">
          Verify Email
        </a>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 24px; line-height: 1.5;">
          If you didn't create an account, you can safely ignore this email.<br/>
          This link expires in 24 hours.
        </p>
      </div>
    </div>
  `;

  await sendEmail({ to: email, subject: 'Verify your StudyMatch account', html });
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;

  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); border-radius: 16px; padding: 40px; text-align: center; color: white;">
        <h1 style="margin: 0 0 10px; font-size: 28px; font-weight: 700;">📚 StudyMatch</h1>
        <p style="margin: 0; font-size: 16px; opacity: 0.9;">AI-Powered Study Group Matcher</p>
      </div>
      <div style="background: #ffffff; border-radius: 16px; padding: 40px; margin-top: 20px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
        <h2 style="color: #1e293b; font-size: 22px; margin: 0 0 16px;">Reset Your Password</h2>
        <p style="color: #64748b; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          You requested a password reset. Click the button below to choose a new password.
        </p>
        <a href="${resetUrl}" 
           style="display: inline-block; background: linear-gradient(135deg, #6366f1, #4f46e5); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 15px;">
          Reset Password
        </a>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 24px; line-height: 1.5;">
          If you didn't request this, you can safely ignore this email.<br/>
          This link expires in 1 hour.
        </p>
      </div>
    </div>
  `;

  await sendEmail({ to: email, subject: 'Reset your StudyMatch password', html });
};

export default sendEmail;
