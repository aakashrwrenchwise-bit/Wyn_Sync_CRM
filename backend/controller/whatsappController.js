import Brevo from "@getbrevo/brevo";
import dotenv from "dotenv";
dotenv.config();

const waClient = new Brevo.TransactionalWhatsAppApi();
waClient.authentications["apiKey"].apiKey = process.env.BREVO_API_KEY;

export const sendWhatsAppMessage = async (req, res) => {
  const { phone, message } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ success: false, error: "phone and message are required" });
  }

  try {
    const data = {
      senderNumber: process.env.BREVO_WHATSAPP_NUMBER,  // your approved WhatsApp sender number
      contactNumbers: [phone],
      text: message
    };

    const response = await waClient.sendWhatsappMessage(data);
    return res.status(200).json({ success: true, data: response });
  } catch (err) {
    console.error("WhatsApp send error:", err.response?.data || err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};



