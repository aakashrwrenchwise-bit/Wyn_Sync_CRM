import Brevo from "@getbrevo/brevo";
import dotenv from "dotenv";
dotenv.config();

const brevoClient = new Brevo.TransactionalEmailsApi();
brevoClient.authentications["apiKey"].apiKey = process.env.BREVO_API_KEY;

export const sendEmail = async (req, res) => {
  try {
    const { to, subject, message } = req.body;
    if (!to || !subject || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const emailData = {
      sender: { email: process.env.BREVO_EMAIL, name: "chindu" },
      to: [{ email: to }],
      subject,
      htmlContent: message,
    };

    if (req.file) {
      emailData.attachment = [
        {
          content: req.file.buffer.toString("base64"),
          name: req.file.originalname,
        },
      ];
    }

    const response = await brevoClient.sendTransacEmail(emailData);
    console.log("✅ Email sent:", response);
    res.status(200).json({ success: true, data: response });
  } catch (error) {
    console.error("❌ Email send error:", error.response?.data || error.message);
    res.status(500).json({ success: false, message: "Email sending failed", error });
  }
};
