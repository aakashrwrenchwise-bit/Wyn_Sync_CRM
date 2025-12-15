import express from "express";
import { sendWhatsAppMessage } from "../controller/whatsappController.js";

const whatsapprouter = express.Router();

// POST /api/whatsapp/send
whatsapprouter.post("/send", sendWhatsAppMessage);

export default whatsapprouter;
