

// import pool from "../database/db.js";
// import { autoAssignLead } from "../services/leadAssignService.js";

// // ✅ Ensure tables exist before use
// // const ensureTables = async () => {
// //   // Enable UUID generation
// //   await pool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

// //   // Leads table with assignment columns
// //   const createLeadsTable = `
// //     CREATE TABLE IF NOT EXISTS leads (
// //       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
// //       name VARCHAR(100) NOT NULL,
// //       phone VARCHAR(20) NOT NULL,
// //       email VARCHAR(100),
// //       source VARCHAR(50),
// //       priority VARCHAR(20),
// //       manager_id UUID,
// //       teamlead_id UUID,
// //       salesexecutive_id UUID,
// //       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// //     );
// //   `;
// //   await pool.query(createLeadsTable);

// //   // Lead assignment counter table for round-robin
// //   const createCounterTable = `
// //     CREATE TABLE IF NOT EXISTS lead_assignment_counter (
// //       role VARCHAR(50) PRIMARY KEY,
// //       last_assigned INT DEFAULT -1
// //     );
// //   `;
// //   await pool.query(createCounterTable);
// // };

// // ✅ Add a new lead with auto-assignment
// export const addLead = async (req, res) => {
//   const { name, phone, email, source, priority } = req.body;

//   try {
//     await ensureTables(); // make sure all tables exist

//     // STEP 1: Insert lead
//     const result = await pool.query(
//       `INSERT INTO leads (name, phone, email, source, priority)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING *`,
//       [name, phone, email, source, priority]
//     );
//     const lead = result.rows[0];

//     // STEP 2: Auto-assign manager → team lead → sales executive
//     const assignment = await autoAssignLead(lead.id);

// res.status(201).json({
//   success: true,
//   message: "Lead added and assigned successfully",
//   lead,
//   assignedTo: assignment,
// });


//     // STEP 3: Return success response
//     res.status(201).json({
//       success: true,
//       message: "Lead added and assigned successfully",
//       lead,
//       assignedTo: assignment,
//     });
//   } catch (error) {
//     console.error("❌ Error adding lead:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to add lead",
//       error: error.message
//     });
//   }
// };



// // ✅ Get all leads with assigned user names
// export const getAllLeads = async (req, res) => {
//   try {
//     await ensureTables();

//     const result = await pool.query(`
//       SELECT 
//         l.id,
//         l.name,
//         l.phone,
//         l.email,
//         l.source,
//         l.priority,
//         l.created_at,

//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name

//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       ORDER BY l.created_at DESC;
//     `);

//     res.status(200).json({
//       success: true,
//       leads: result.rows,
//     });
//   } catch (error) {
//     console.error("❌ Error fetching leads:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch leads",
//       error: error.message,
//     });
//   }
// };


// // ✅ Update a lead
// export const updateLead = async (req, res) => {
//   const { id } = req.params;
//   const { name, phone, email, source, priority } = req.body;

//   try {
//     await ensureTables();

//     const result = await pool.query(
//       `UPDATE leads 
//        SET name = $1, phone = $2, email = $3, source = $4, priority = $5
//        WHERE id = $6
//        RETURNING *`,
//       [name, phone, email, source, priority, id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ success: false, message: "Lead not found" });
//     }

//     res.status(200).json({
//       success: true,
//       message: "Lead updated successfully",
//       lead: result.rows[0],
//     });
//   } catch (error) {
//     console.error("❌ Error updating lead:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to update lead",
//       error: error.message
//     });
//   }
// };


// export const getLeadsByManager = async (req, res) => {
//   const { managerId } = req.params;

//   try {
//     await ensureTables();

//     const result = await pool.query(`
//       SELECT 
//         l.id,
//         l.name,
//         l.phone,
//         l.email,
//         l.source,
//         l.priority,
//         l.created_at,

//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name

//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       WHERE l.manager_id = $1
//       ORDER BY l.created_at DESC
//     `, [managerId]);

//     res.status(200).json({
//       success: true,
//       leads: result.rows,
//     });

//   } catch (error) {
//     console.error("❌ Error fetching manager leads:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch manager leads",
//     });
//   }
// };


// export const getLeadsByTeamLead = async (req, res) => {
//   const { teamLeadId } = req.params;

//   try {
//     await ensureTables();

//     const result = await pool.query(`
//       SELECT 
//         l.id,
//         l.name,
//         l.phone,
//         l.email,
//         l.source,
//         l.priority,
//         l.created_at,

//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name

//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       WHERE l.teamlead_id = $1
//       ORDER BY l.created_at DESC
//     `, [teamLeadId]);

//     res.status(200).json({
//       success: true,
//       leads: result.rows,
//     });

//   } catch (error) {
//     console.error("❌ Error fetching team lead leads:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch team lead leads",
//     });
//   }
// };


// export const getLeadsBySalesExecutive = async (req, res) => {
//   const { salesExecutiveId } = req.params;

//   try {
//     await ensureTables();

//     const result = await pool.query(
//       `
//       SELECT 
//         l.id,
//         l.name,
//         l.phone,
//         l.email,
//         l.source,
//         l.priority,
//         l.created_at,

//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name

//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       WHERE l.salesexecutive_id = $1
//       ORDER BY l.created_at DESC
//       `,
//       [salesExecutiveId]
//     );

//     res.status(200).json({
//       success: true,
//       leads: result.rows,
//     });
//   } catch (error) {
//     console.error("❌ Error fetching sales executive leads:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch sales executive leads",
//     });
//   }
// };




import pool from "../database/db.js";
import { autoAssignLead } from "../services/leadAssignService.js";

// ✅ Add a new lead with auto-assignment
export const addLead = async (req, res) => {
  const { name, phone, email, source, priority } = req.body;

  try {
    // STEP 1: Insert lead
    const result = await pool.query(
      `INSERT INTO leads (name, phone, email, source, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, phone, email, source, priority]
    );

    const lead = result.rows[0];

    // STEP 2: Auto-assign
    const assignment = await autoAssignLead(lead.id);

    // ✅ SINGLE RESPONSE (VERY IMPORTANT)
    return res.status(201).json({
      success: true,
      message: "Lead added and assigned successfully",
      lead,
      assignedTo: assignment,
    });

  } catch (error) {
    console.error("❌ Error adding lead:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add lead",
      error: error.message,
    });
  }
};

// ✅ Get all leads
export const getAllLeads = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        l.id,
        l.name,
        l.phone,
        l.email,
        l.source,
        l.priority,
        l.created_at,
        m.name AS manager_name,
        t.name AS teamlead_name,
        e.name AS salesexecutive_name
      FROM leads l
      LEFT JOIN users m ON m.id = l.manager_id
      LEFT JOIN users t ON t.id = l.teamlead_id
      LEFT JOIN users e ON e.id = l.salesexecutive_id
      ORDER BY l.created_at DESC
    `);

    return res.status(200).json({
      success: true,
      leads: result.rows,
    });

  } catch (error) {
    console.error("❌ Error fetching leads:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch leads",
      error: error.message,
    });
  }
};

// ✅ Update lead
export const updateLead = async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, source, priority } = req.body;

  try {
    const result = await pool.query(
      `UPDATE leads
       SET name=$1, phone=$2, email=$3, source=$4, priority=$5
       WHERE id=$6
       RETURNING *`,
      [name, phone, email, source, priority, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead: result.rows[0],
    });

  } catch (error) {
    console.error("❌ Error updating lead:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update lead",
      error: error.message,
    });
  }
};

// ✅ Filtered APIs
export const getLeadsByManager = async (req, res) => {
  const { managerId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM leads WHERE manager_id = $1 ORDER BY created_at DESC`,
      [managerId]
    );
    return res.status(200).json({ success: true, leads: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed" });
  }
};

export const getLeadsByTeamLead = async (req, res) => {
  const { teamLeadId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM leads WHERE teamlead_id = $1 ORDER BY created_at DESC`,
      [teamLeadId]
    );
    return res.status(200).json({ success: true, leads: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed" });
  }
};

export const getLeadsBySalesExecutive = async (req, res) => {
  const { salesExecutiveId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM leads WHERE salesexecutive_id = $1 ORDER BY created_at DESC`,
      [salesExecutiveId]
    );
    return res.status(200).json({ success: true, leads: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed" });
  }
};
