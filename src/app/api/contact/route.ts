import { NextRequest, NextResponse } from "next/server";

interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot field – invisible for humans, filled in by spam bots. */
  website?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * POST /api/contact
 * Validates and processes the contact form submission.
 * Optionally sends an email via Nodemailer if environment variables are configured.
 */
export async function POST(request: NextRequest) {
  try {
    const body: Partial<ContactPayload> = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    // Spam bot: pretend success, do nothing.
    if (body.website) return NextResponse.json({ success: true }, { status: 200 });

    // Server-side validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Alle Pflichtfelder müssen ausgefüllt sein." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Ungültige E-Mail-Adresse." },
        { status: 400 }
      );
    }

    if (name.length > 200 || email.length > 320 || message.length > 10000) {
      return NextResponse.json({ error: "Eingabe zu lang." }, { status: 400 });
    }

    if (message.length < 10) {
      return NextResponse.json(
        { error: "Die Nachricht ist zu kurz." },
        { status: 400 }
      );
    }

    // Optional: send email via Nodemailer
    // Requires SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO in .env.local
    if (process.env.SMTP_HOST) {
      try {
        const nodemailer = await import("nodemailer");
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT ?? "587", 10),
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: `"Chronik Schwiesselmann" <${process.env.SMTP_USER}>`,
          to: process.env.CONTACT_TO ?? process.env.SMTP_USER,
          replyTo: email,
          subject: `Kontaktanfrage von ${name.replace(/[\r\n]+/g, " ")}`,
          text: `Name: ${name}\nE-Mail: ${email}\n\nNachricht:\n${message}`,
          html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>E-Mail:</strong> ${escapeHtml(email)}</p><hr/><p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`,
        });
      } catch (mailErr) {
        console.error("E-Mail konnte nicht gesendet werden:", mailErr);
        // Don't fail the request if email fails – log it and continue
      }
    } else {
      // Log to console when SMTP is not configured
      console.log("Neue Kontaktanfrage (kein SMTP konfiguriert):", { name, email, message });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Fehler in /api/contact:", err);
    return NextResponse.json(
      { error: "Interner Serverfehler." },
      { status: 500 }
    );
  }
}
