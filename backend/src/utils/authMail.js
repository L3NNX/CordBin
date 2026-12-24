import nodemailer from "nodemailer";

export async function sendAuthMail(email, token, reset) {
  const url = new URL(reset ? "/reset-password" : "/verify-email", process.env.FRONTEND_URL);
  url.hash = "token=" + token;
  const subject = reset ? "Set a new CordBin password" : "Verify your CordBin email";
  const text = [subject, url.href, "This link expires in 15 minutes. If you didn't request it, ignore this email."].join("\n\n");

  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) throw new Error("Incomplete Gmail configuration");
  const smtp = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  try {
    await smtp.sendMail({ from: { name: "CordBin", address: user }, to: email, subject, text });
  } catch (error) {
    // Never log SMTP responses, credentials or links. Avoid duplicate sends on timeout.
    console.warn("Gmail delivery failed", error.code, error.responseCode);
    throw new Error("delivery-failed");
  }
}
