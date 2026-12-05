
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendContactNotification(data: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const toEmail = process.env.CONTACT_NOTIFICATION_EMAIL;

  if (
    !process.env.RESEND_API_KEY ||
    !fromEmail ||
    !toEmail
  ) {
    throw new Error("Email service configuration is incomplete");
  }

  const { data: result, error } = await resend.emails.send({
    from: fromEmail,
    to: toEmail,
    replyTo: data.email,
    subject: `New Contact Enquiry: ${data.subject}`,
    text: `
New contact form submission

Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || "Not provided"}
Subject: ${data.subject}

Message:
${data.message}
    `.trim(),
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("Failed to send contact notification");
  }

  return result;
}
