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
            firstName,
            lastName,
            email,
            phone,
            propertyAddress,
            projectDescription,
            contactMethod,
        } = req.body;

        // Checkbox array handling
        let services = req.body["servicesNeeded[]"] || [];
        if (!Array.isArray(services)) services = [services];

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS,
            },
        });

        const html = `
      <h2>New Quote Request</h2>
      <p><b>Name:</b> ${esc(firstName)} ${esc(lastName)}</p>
      <p><b>Email:</b> ${esc(email)}</p>
      <p><b>Phone:</b> ${esc(phone || "N/A")}</p>
      <p><b>Property Address:</b> ${esc(propertyAddress)}</p>
      <p><b>Services Needed:</b> ${services.map(esc).join(", ")}</p>
      <p><b>Preferred Contact:</b> ${esc(contactMethod)}</p>
      <p><b>Description:</b></p>
      <p>${esc(projectDescription || "None")}</p>
    `;

        await transporter.sendMail({
            from: `" Iron Oak Quote Form" <${process.env.GMAIL_USER}>`,
            to: "ironoaktreecollc@gmail.com, support@ironoaktreeco.com",
            subject: "New Quote Request",
            html,
        });

        res.writeHead(302, {
            Location: "https://ironoaktreeco.com/thank-you/",
        });
        res.end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Email failed" });
    }
}
