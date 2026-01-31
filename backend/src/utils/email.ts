/**
 * Email Service Utility Module
 * Handles email sending and templating
 * Note: In production, integrate with services like SendGrid, AWS SES, or Nodemailer
 */

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send OTP email
 * @param email - Recipient email address
 * @param otp - OTP code to send
 * @returns Promise<boolean>
 */
export async function sendOTPEmail(
  email: string,
  otp: string,
  expiryMinutes: number = 10
): Promise<boolean> {
  const subject = 'Your Splitz OTP Code';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Verify Your Phone Number</h2>
      <p>Hello,</p>
      <p>Your OTP code is:</p>
      <div style="background-color: #f0f0f0; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        <h1 style="color: #007AFF; margin: 0; letter-spacing: 5px; font-size: 32px;">${otp}</h1>
      </div>
      <p style="color: #666;">This code will expire in ${expiryMinutes} minutes.</p>
      <p style="color: #999; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">Splitz - Payment Splitting App</p>
    </div>
  `;

  const text = `Your Splitz OTP code is: ${otp}. This code will expire in ${expiryMinutes} minutes.`;

  return sendEmail({
    to: email,
    subject,
    html,
    text,
  });
}

/**
 * Send welcome email
 * @param email - Recipient email address
 * @param displayName - User's display name
 * @returns Promise<boolean>
 */
export async function sendWelcomeEmail(email: string, displayName: string): Promise<boolean> {
  const subject = 'Welcome to Splitz!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Splitz!</h2>
      <p>Hi ${displayName},</p>
      <p>Welcome to Splitz - the easiest way to split payments with friends.</p>
      <p>You can now:</p>
      <ul style="color: #666;">
        <li>Create and manage expense groups</li>
        <li>Split bills automatically</li>
        <li>Track who owes whom</li>
        <li>Send payment reminders</li>
      </ul>
      <p>
        <a href="https://splitz.app" style="background-color: #007AFF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Get Started
        </a>
      </p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">Splitz - Payment Splitting App</p>
    </div>
  `;

  const text = `Welcome to Splitz, ${displayName}! You can now create and manage expense groups.`;

  return sendEmail({
    to: email,
    subject,
    html,
    text,
  });
}

/**
 * Send payment reminder email
 * @param email - Recipient email address
 * @param payerName - Name of person who needs to pay
 * @param amount - Amount owed
 * @param ownerName - Name of person owed
 * @returns Promise<boolean>
 */
export async function sendPaymentReminderEmail(
  email: string,
  payerName: string,
  amount: number,
  ownerName: string
): Promise<boolean> {
  const subject = `Payment Reminder: ${payerName} owes ${ownerName} ₹${amount}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Payment Reminder</h2>
      <p>Hello,</p>
      <p><strong>${payerName}</strong> owes <strong>${ownerName}</strong> ₹<strong>${amount}</strong></p>
      <p>
        <a href="https://splitz.app/settle" style="background-color: #007AFF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View Details
        </a>
      </p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">Splitz - Payment Splitting App</p>
    </div>
  `;

  const text = `Reminder: ${payerName} owes ${ownerName} ₹${amount}`;

  return sendEmail({
    to: email,
    subject,
    html,
    text,
  });
}

/**
 * Main email sending function
 * Note: This is a stub implementation. In production, integrate with actual email service
 * @param options - Email options
 * @returns Promise<boolean>
 */
async function sendEmail(options: EmailOptions): Promise<boolean> {
  console.log(`📧 Email prepared to send:`);
  console.log(`   To: ${options.to}`);
  console.log(`   Subject: ${options.subject}`);
  console.log(`   ${options.text}`);
  console.log(`   ---`);

  // TODO: In production, uncomment and configure your email service
  // Examples:
  // - SendGrid: using @sendgrid/mail
  // - AWS SES: using aws-sdk
  // - Nodemailer: using nodemailer
  // - Mailgun: using mailgun.js

  /*
  try {
    // Example with Nodemailer:
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    console.log(`✅ Email sent successfully to ${options.to}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send email to ${options.to}:`, error);
    return false;
  }
  */

  // For now, log and return success
  return true;
}

export default {
  sendOTPEmail,
  sendWelcomeEmail,
  sendPaymentReminderEmail,
  sendEmail,
};
