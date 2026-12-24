
import "server-only";

import QRCode from "qrcode";

type TicketEmailInput = {
  email: string;
  fullName: string;
  ticketToken: string;
  eventName: string;
  eventDate?: string | null;
  eventTime?: string | null;
  venue?: string | null;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

export async function sendTicketConfirmationEmail(
  input: TicketEmailInput
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://gee8-phi.vercel.app"
  ).replace(/\/+$/, "");

  if (!apiKey || !fromEmail) {
    console.warn(
      "Gee8 ticket email not sent: Resend environment variables are missing."
    );
    return false;
  }

  try {
    const ticketUrl = `${siteUrl}/ticket/${encodeURIComponent(
      input.ticketToken
    )}`;

    const qrDataUrl = await QRCode.toDataURL(input.ticketToken, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: "H",
    });

    const qrBase64 = qrDataUrl.split(",")[1];

    if (!qrBase64) {
      throw new Error("Could not generate ticket QR image.");
    }

    const name = escapeHtml(input.fullName);
    const event = escapeHtml(input.eventName);
    const date = input.eventDate
      ? escapeHtml(input.eventDate)
      : "See your ticket";
    const time = input.eventTime
      ? escapeHtml(input.eventTime)
      : "See your ticket";
    const venue = input.venue
      ? escapeHtml(input.venue)
      : "See your ticket";

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#242424;line-height:1.6">
        <div style="background:#242424;padding:25px;text-align:center">
          <h1 style="color:#ffffff;margin:0">Gee8</h1>
        </div>

        <div style="padding:28px 20px">
          <h2 style="margin-top:0">Your ticket is confirmed!</h2>

          <p>Hello ${name},</p>

          <p>Your registration for <strong>${event}</strong> was successful.</p>

          <div style="background:#f7f6f4;padding:18px;border-radius:12px">
            <p><strong>Event:</strong> ${event}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
            <p><strong>Venue:</strong> ${venue}</p>
          </div>

          <p style="margin-top:24px">
            Your QR code is attached to this email. Save it and present it
            at the entrance.
          </p>

          <p style="text-align:center;margin:28px 0">
            <a href="${ticketUrl}"
              style="background:#e76b24;color:#ffffff;padding:14px 24px;text-decoration:none;border-radius:8px;font-weight:bold">
              View my ticket
            </a>
          </p>

          <p style="font-size:13px;color:#666">
            Keep this email safe. You can use the ticket link above to access
            your ticket again.
          </p>
        </div>

        <div style="padding:18px;text-align:center;background:#f7f6f4;color:#777;font-size:12px">
          Powered by Gee8
        </div>
      </div>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.email],
        subject: `Your ${input.eventName} ticket is confirmed`,
        html,
        text: [
          `Hello ${input.fullName},`,
          `Your registration for ${input.eventName} was successful.`,
          `Date: ${input.eventDate || "See your ticket"}`,
          `Time: ${input.eventTime || "See your ticket"}`,
          `Venue: ${input.venue || "See your ticket"}`,
          `View your ticket: ${ticketUrl}`,
          "Your QR code is attached to this email.",
        ].join("\n"),
        attachments: [
          {
            filename: "Gee8-Ticket-QR.png",
            content: qrBase64,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gee8 email provider error:", errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Gee8 ticket confirmation email failed:", error);
    return false;
  }
}
