import nodemailer from "nodemailer";

function getTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  if (!smtpHost) return null;
  return nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function getFrom() {
  return process.env.SMTP_FROM || "Tradeo <noreply@tradeo.io>";
}

function emailWrapper(title: string, body: string) {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0f;padding:40px 20px;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#111118;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">
        <tr><td style="padding:32px 40px 24px;border-bottom:1px solid rgba(255,255,255,0.06);">
          <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;color:rgba(255,122,0,0.7);">Tradeo Private System</p>
        </td></tr>
        <tr><td style="padding:32px 40px;">
          ${body}
        </td></tr>
        <tr><td style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.06);">
          <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.2);">\u00a9 Tradeo \u2014 Authorized Personnel Only</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail({
  to,
  name,
  verifyUrl,
}: {
  to: string;
  name: string;
  verifyUrl: string;
}) {
  console.log(`[Tradeo Auth] Email verification requested for ${to}`);
  console.log(`[Tradeo Auth] Verify URL: ${verifyUrl}`);

  const transporter = getTransporter();
  if (!transporter) {
    console.log("[Tradeo Auth] SMTP not configured — verification link logged above.");
    return;
  }

  await transporter.sendMail({
    from: getFrom(),
    to,
    subject: "Verify your Tradeo account",
    html: emailWrapper("Verify your email", `
      <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#ffffff;">Verify your email</h1>
      <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.5);line-height:1.6;">Hi ${name}, thank you for creating your Tradeo account. Please confirm your email address by clicking the button below.</p>
      <a href="${verifyUrl}" style="display:inline-block;padding:13px 28px;background:#ff7a00;color:#000000;font-size:14px;font-weight:700;text-decoration:none;border-radius:10px;letter-spacing:0.01em;">Verify Email</a>
      <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,0.3);line-height:1.6;">This link expires in 24 hours. If you did not create this account, you can safely ignore this email.</p>
    `),
    text: `Hi ${name},\n\nVerify your Tradeo account using this link:\n${verifyUrl}\n\nThis link expires in 24 hours.\n\nIf you did not create this account, ignore this email.\n\n\u2014 Tradeo`,
  });
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  console.log(`[Tradeo Auth] Password reset requested for ${to}`);
  console.log(`[Tradeo Auth] Reset URL: ${resetUrl}`);

  const transporter = getTransporter();
  if (!transporter) {
    console.log("[Tradeo Auth] SMTP not configured — reset link logged above.");
    return;
  }

  await transporter.sendMail({
    from: getFrom(),
    to,
    subject: "Reset your Tradeo password",
    html: emailWrapper("Reset your password", `
      <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#ffffff;">Reset your password</h1>
      <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.5);line-height:1.6;">Hi ${name}, we received a request to reset the password for your Tradeo account.</p>
      <a href="${resetUrl}" style="display:inline-block;padding:13px 28px;background:#ff7a00;color:#000000;font-size:14px;font-weight:700;text-decoration:none;border-radius:10px;letter-spacing:0.01em;">Reset Password</a>
      <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,0.3);line-height:1.6;">This link expires in 1 hour. If you did not request a password reset, you can safely ignore this email \u2014 your password will not be changed.</p>
    `),
    text: `Hi ${name},\n\nReset your Tradeo password using this link:\n${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you did not request this, ignore this email.\n\n\u2014 Tradeo`,
  });
}
