import pool from "../database/db.js";

// 🧱 Create table if it doesn’t exist (acts like model)
const createNotesTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notes (
        id SERIAL PRIMARY KEY,
        lead_id VARCHAR(255) NOT NULL,
        lead_name VARCHAR(255),
        category VARCHAR(100) DEFAULT 'General',
        note TEXT NOT NULL,
        author VARCHAR(100) DEFAULT 'Current User',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ Notes table ready");
  } catch (err) {
    console.error("❌ Error creating notes table:", err.message);
  }
};

// Immediately ensure table exists
createNotesTable();

/* ======================================================
   📦 CONTROLLER LOGIC
====================================================== */

// ➕ Add a new note
const addNote = async (req, res) => {
  try {
    const { leadId, leadName, category, note, author } = req.body;

    if (!leadId || !note)
      return res.status(400).json({ message: "Lead ID and note are required" });

    const result = await pool.query(
      `INSERT INTO notes (lead_id, lead_name, category, note, author, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [leadId, leadName, category || "General", note, author || "Current User"]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error adding note:", error.message);
    res.status(500).json({ message: "Error adding note", error: error.message });
  }
};

// 📜 Get all notes for a lead
const getNotesByLead = async (req, res) => {
  try {
    const { leadId } = req.params;

    const result = await pool.query(
      "SELECT * FROM notes WHERE lead_id = $1 ORDER BY created_at DESC",
      [leadId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching notes:", error.message);
    res.status(500).json({ message: "Error fetching notes", error: error.message });
  }
};

// ❌ Delete a note by ID
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("DELETE FROM notes WHERE id = $1 RETURNING *", [id]);

    if (result.rowCount === 0)
      return res.status(404).json({ message: "Note not found" });

    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting note:", error.message);
    res.status(500).json({ message: "Error deleting note", error: error.message });
  }
};

export default { addNote, getNotesByLead, deleteNote };
