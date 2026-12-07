import nodemailer from "nodemailer";

// Escape user input before placing it in the email HTML.
function esc(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).send("Method not allowed");
    }

    try {
        const {
            contactName,
            contactEmail,
            contactPhone,
            contactService,
            contactMessage,
        } = req.body;

        if (!contactName || !contactEmail || !contactService || !contactMessage) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS,
            },
        });

        const html = `
      <h2>New Contact Message</h2>
      <p><b>Name:</b> ${esc(contactName)}</p>
      <p><b>Email:</b> ${esc(contactEmail)}</p>
      <p><b>Phone:</b> ${esc(contactPhone || "N/A")}</p>
      <p><b>Service Needed:</b> ${esc(contactService)}</p>
      <p><b>Message:</b></p>
      <p>${esc(contactMessage)}</p>
    `;

        await transporter.sendMail({
            from: `" Iron Oak Website Contact" <${process.env.GMAIL_USER}>`,
            to: "ironoaktreecollc@gmail.com, support@ironoaktreeco.com",
            replyTo: contactEmail,
            subject: `New Contact Form — ${String(contactService).replace(/[\r\n]/g, " ")}`,
            html,
        });

        res.writeHead(302, {
            Location: "https://ironoaktreeco.com/thank-you/",
        });
        res.end();
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to send email" });
    }
}
