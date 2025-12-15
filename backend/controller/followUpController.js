// controllers/followUpController.js
import pool from "../database/db.js";

// Get follow-ups for a specific lead
export const getFollowUps = async (req, res) => {
  try {
    const { leadId } = req.params; // leadId from URL

    if (!leadId) return res.status(400).json({ error: "leadId is required" });

    const result = await pool.query(
      "SELECT * FROM followups WHERE lead_id=$1 ORDER BY datetime ASC",
      [leadId]
    );

    res.status(200).json({ success: true, followUps: result.rows });
  } catch (error) {
    console.error("Get follow-ups error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add a follow-up for a lead
export const addFollowUp = async (req, res) => {
  try {
    const { leadId, date, time, notes } = req.body;

    if (!leadId || !date || !time || !notes)
      return res.status(400).json({ error: "All fields are required" });

    // Convert to proper formats
    const dateOnly = date.split("T")[0]; // YYYY-MM-DD
    const datetime = new Date(`${dateOnly}T${time}`);

    // Ensure table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS followups (
        id SERIAL PRIMARY KEY,
        lead_id UUID NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        datetime TIMESTAMP NOT NULL,
        notes TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Insert follow-up
    const result = await pool.query(
      `INSERT INTO followups (lead_id, date, time, datetime, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [leadId, dateOnly, time, datetime, notes]
    );

    res.status(201).json({ success: true, followUp: result.rows[0] });
  } catch (error) {
    console.error("Add follow-up error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};



// Delete a follow-up
export const deleteFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM followups WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Follow-up not found" });

    res.status(200).json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    console.error("Delete follow-up error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
