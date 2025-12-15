// controllers/callController.js
import twilio from "twilio";
import pool from "../database/db.js";
import crypto from "crypto";

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Save call record (after call ended)
export const saveCall = async (req, res) => {
  try {
    const { leadName, phone, duration, result, notes, followUpDate, followUpTime } = req.body;

    if (!phone) return res.status(400).json({ error: "Phone is required" });

    // 1️⃣ Ensure 'calls' table exists
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS calls (
        id UUID PRIMARY KEY,
        lead_name VARCHAR(255) DEFAULT 'Quick Call',
        phone VARCHAR(20) NOT NULL,
        duration VARCHAR(10),
        result VARCHAR(50) DEFAULT 'Unknown',
        notes TEXT,
        follow_up_date DATE,
        follow_up_time TIME,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        type VARCHAR(50) DEFAULT 'outbound',
        executive VARCHAR(50) DEFAULT 'You'
      );
    `;
    await pool.query(createTableQuery);

    // 2️⃣ Insert the call record
    const id = crypto.randomUUID();
    const insertQuery = `
      INSERT INTO calls
      (id, lead_name, phone, duration, result, notes, follow_up_date, follow_up_time, type, executive)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *;
    `;
    const values = [
      id,
      leadName || "Quick Call",
      phone,
      duration,
      result || "Unknown",
      notes || "",
      followUpDate || null,
      followUpTime || null,
      "outbound",
      "You"
    ];

    const { rows } = await pool.query(insertQuery, values);

    res.status(200).json({ success: true, call: rows[0] });
  } catch (error) {
    console.error("Save call error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Optional: Initiate a call via Twilio Programmable Voice
export const makeCall = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: "Phone is required" });

    const call = await client.calls.create({
      twiml: `<Response><Say>Hello! This is a test call from your CRM.</Say></Response>`,
      to: phone,
      from: process.env.TWILIO_PHONE_NUMBER,
    });

    res.status(200).json({ success: true, sid: call.sid });
  } catch (error) {
    console.error("Make call error:", error);
    if (error.code === 21219) {
      return res.status(400).json({
        success: false,
        error: "Cannot call unverified number on Twilio trial account. Verify the number or upgrade your account.",
        moreInfo: error.moreInfo
      });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

