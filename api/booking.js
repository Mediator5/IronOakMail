import nodemailer from "nodemailer";

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const { to, subject, text, html } = req.body;

        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({ error: "Missing fields" });
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS,
            },
        });

        const info = await transporter.sendMail({
            from: `"Your App" <${process.env.GMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });

        return res.status(200).json({
            success: true,
            messageId: info.messageId,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Email failed",
            details: err.message,
        });
    }
}
