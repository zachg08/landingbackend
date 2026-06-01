// ─────────────────────────────────────────
//  Genius Portals – Email Backend
//  Handles: contact form, demo requests,
//           and newsletter signups
// ─────────────────────────────────────────

require("dotenv").config();
const express    = require("express");
const nodemailer = require("nodemailer");
const cors       = require("cors");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ──
// Allows your frontend website to talk to this backend
app.use(cors({
  origin: process.env.FRONTEND_URL || "*"
}));
// Allows the server to read JSON data sent from forms
app.use(express.json());


// ── EMAIL TRANSPORTER ──
// This is what actually sends the emails, using your Office 365 account
const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",   // Microsoft's outgoing mail server
  port: 587,                     // the standard secure port for Office 365
  secure: false,                 // Office 365 uses STARTTLS, not SSL, so this must be false
  auth: {
    user: process.env.EMAIL_USER,  // your Office 365 email address
    pass: process.env.EMAIL_PASS   // your Office 365 password
  },
  tls: {
    ciphers: "SSLv3"             // required for Office 365 to accept the connection
  }
});


// ── HEALTH CHECK ──
// Visit your backend URL in the browser to confirm it's running
app.get("/", (req, res) => {
  res.send("Genius Portals backend is running.");
});


// ── CONTACT FORM ──
// Called when someone submits the contact form on contact.html
app.post("/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Make sure the required fields are filled in
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to:   "info@geniustech.co.uk",
      replyTo: email,                       // so you can reply directly to the sender
      subject: `New Contact Message: ${subject || "No subject"}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject || "Not provided"}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `
    });

    res.json({ success: true, message: "Message sent successfully." });

  } catch (error) {
    console.error("Contact form error:", error);
    res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});


// ── DEMO REQUEST FORM ──
// Called when someone fills in the demo booking form on demo.html
app.post("/demo", async (req, res) => {
  const { name, company, email, phone, portalType } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required." });
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to:   "info@geniustech.co.uk",
      replyTo: email,
      subject: `New Demo Request from ${company || name}`,
      html: `
        <h2>New Demo Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Company:</strong> ${company || "Not provided"}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
        <p><strong>Portal Type Interested In:</strong> ${portalType || "Not specified"}</p>
      `
    });

    res.json({ success: true, message: "Demo request sent successfully." });

  } catch (error) {
    console.error("Demo form error:", error);
    res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});


// ── CALL BACK REQUEST (popup) ──
app.post("/newsletter", async (req, res) => {
  const { email, phone } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email address is required." });
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to:   "info@geniustech.co.uk",
      subject: `New Call Back Request`,
      html: `
        <h2>New Call Back Request</h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
        <p>This person requested a call back via the popup on the DashSpace website.</p>
      `
    });

    res.json({ success: true, message: "Request sent successfully." });

  } catch (error) {
    console.error("Call back request error:", error);
    res.status(500).json({ error: "Failed to send. Please try again." });
  }
});


// ── START SERVER ──
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});