import nodemailer from "nodemailer";

let transporter = null;
let smtpInitialized = false;

const initializeSMTP = () => {
  if (smtpInitialized) return;
  smtpInitialized = true;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM || smtpUser;
  const smtpSecure = smtpPort === 465 ? true : false;

  console.log(`📧 SMTP Configuration Check:`);
  console.log(`   Host: ${smtpHost}`);
  console.log(`   Port: ${smtpPort}`);
  console.log(`   Secure: ${smtpSecure}`);
  console.log(`   User: ${smtpUser}`);

  const canSendMail = Boolean(smtpHost && smtpUser && smtpPass && smtpFrom);
  console.log(`   Can Send Mail: ${canSendMail}`);

  if (canSendMail) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    
    // Verify connection
    transporter.verify()
      .then(() => {
        console.log("✅ SMTP Connection Verified - Ready to send emails");
      })
      .catch((error) => {
        console.error("❌ SMTP Connection Error:", error.message);
        console.error("❌ Details:", error);
      });
  } else {
    console.warn("⚠️  SMTP is not configured properly");
  }
};

export const sendPasswordResetOtpEmail = async ({ to, name, role, otp }) => {
  // Initialize SMTP on first use
  initializeSMTP();
  
  if (!transporter) {
    console.warn("⚠️  SMTP is not configured. Simulating email send.");
    console.log(`\n╔════════════════════════════════════════════════════════╗`);
    console.log(`║         PASSWORD RESET OTP (SIMULATED)                 ║`);
    console.log(`╠════════════════════════════════════════════════════════╣`);
    console.log(`║ To: ${to.padEnd(46)}║`);
    console.log(`║ Name: ${(name || "N/A").padEnd(42)}║`);
    console.log(`║ Role: ${(role || "N/A").padEnd(42)}║`);
    console.log(`╠════════════════════════════════════════════════════════╣`);
    console.log(`║ OTP: ${otp.padEnd(47)}║`);
    console.log(`║ Valid for: 10 minutes                                  ║`);
    console.log(`╚════════════════════════════════════════════════════════╝\n`);
    return Promise.resolve(true);
  }

  try {
    const roleLabel = role ? role.charAt(0).toUpperCase() + role.slice(1) : "User";
    const smtpFrom = process.env.SMTP_FROM || process.env.SMTP_USER;

    const mailOptions = {
      from: smtpFrom,
      to,
      subject: `Student Sphere password reset OTP for ${roleLabel} account`,
      text: `Hello ${name || "there"},\n\nYour password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes. Do not share this code with anyone.\n\nIf you did not request this, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h2 style="margin: 0 0 12px;">Student Sphere Password Reset</h2>
          <p>Hello ${name || "there"},</p>
          <p>Your password reset OTP is:</p>
          <div style="background: #f5f5f5; border: 2px solid #0f172a; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="margin: 0; font-size: 48px; letter-spacing: 10px; color: #0f172a; font-family: monospace;">
              ${otp}
            </h1>
          </div>
          <p style="color: #666;">
            <strong>Valid for:</strong> 10 minutes<br>
            <strong>Do not share:</strong> Never share this code with anyone
          </p>
          <p>If you did not request this, please ignore this email.</p>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent successfully to ${to}`);
    console.log(`   Message ID: ${result.messageId}`);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send OTP email to ${to}:`, error.message);
    throw error;
  }
};