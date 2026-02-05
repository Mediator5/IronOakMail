import nodemailer from "nodemailer";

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
      <p><b>Name:</b> ${firstName} ${lastName}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone || "N/A"}</p>
      <p><b>Property Address:</b> ${propertyAddress}</p>
      <p><b>Services Needed:</b> ${services.join(", ")}</p>
      <p><b>Preferred Contact:</b> ${contactMethod}</p>
      <p><b>Description:</b></p>
      <p>${projectDescription || "None"}</p>
    `;

        await transporter.sendMail({
            from: `" Iron Oak Quote Form" <${process.env.GMAIL_USER}>`,
            to: 'ironoaktreecollc@gmail.com, support@ironoaktreeco.com, fiyinfolumdtv@gmail.com', // send to yourself
            subject: "New Quote Request",
            html,
        });

        res.writeHead(302, {
            Location: "https://ironoaktreeco.com/thank-you/"
        });
        res.end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Email failed" });
    }
}
