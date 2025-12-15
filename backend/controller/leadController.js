// import pool from "../database/db.js";

// // ✅ Ensure tables exist before use
// const ensureTables = async () => {
//   try {
//     // Enable UUID generation if not already enabled
//     await pool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

//     // First ensure users table exists (since we reference it)
//     const createUsersTable = `
//       CREATE TABLE IF NOT EXISTS users (
//         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//         name VARCHAR(100) NOT NULL,
//         email VARCHAR(100) UNIQUE NOT NULL,
//         role VARCHAR(50) NOT NULL,
//         password VARCHAR(100) NOT NULL,
//         reports_to UUID,
//         status VARCHAR(50) DEFAULT 'active',
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       );
//     `;
//     await pool.query(createUsersTable);

//     // Leads table with assignment columns
//     const createLeadsTable = `
//       CREATE TABLE IF NOT EXISTS leads (
//         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//         name VARCHAR(100) NOT NULL,
//         phone VARCHAR(20) NOT NULL,
//         email VARCHAR(100),
//         source VARCHAR(50),
//         priority VARCHAR(20) CHECK (priority IN ('hot', 'warm', 'cold')),
//         manager_id UUID REFERENCES users(id),
//         teamlead_id UUID REFERENCES users(id),
//         salesexecutive_id UUID REFERENCES users(id),
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       );
//     `;
//     await pool.query(createLeadsTable);

//     // Lead assignment counter table for round-robin
//     const createCounterTable = `
//       CREATE TABLE IF NOT EXISTS lead_assignment_counter (
//         role VARCHAR(50) PRIMARY KEY,
//         last_assigned INT DEFAULT -1
//       );
//     `;
//     await pool.query(createCounterTable);

//     // Initialize counters if empty
//     const roles = ['Manager', 'Team Lead', 'Sales Executive'];
//     for (const role of roles) {
//       await pool.query(`
//         INSERT INTO lead_assignment_counter (role, last_assigned) 
//         VALUES ($1, -1)
//         ON CONFLICT (role) DO NOTHING
//       `, [role]);
//     }

//     console.log("✅ All tables ensured");
//   } catch (error) {
//     console.error("❌ Error ensuring tables:", error);
//     throw error;
//   }
// };

// // ✅ Simple round-robin assignment function
// const autoAssignLead = async (leadId) => {
//   try {
//     // Get all active users by role
//     const managers = await pool.query(
//       "SELECT id, name FROM users WHERE role = 'Manager' AND status = 'active' ORDER BY name"
//     );
//     const teamLeads = await pool.query(
//       "SELECT id, name FROM users WHERE role = 'Team Lead' AND status = 'active' ORDER BY name"
//     );
//     const executives = await pool.query(
//       "SELECT id, name FROM users WHERE role = 'Sales Executive' AND status = 'active' ORDER BY name"
//     );

//     // Get current counters
//     const counterResult = await pool.query(
//       "SELECT role, last_assigned FROM lead_assignment_counter"
//     );
//     const counters = {};
//     counterResult.rows.forEach(row => {
//       counters[row.role] = row.last_assigned;
//     });

//     // Assign manager (round-robin)
//     let manager = null;
//     let teamLead = null;
//     let executive = null;

//     if (managers.rows.length > 0) {
//       const nextIndex = (counters['Manager'] + 1) % managers.rows.length;
//       manager = managers.rows[nextIndex];
//       await pool.query(
//         "UPDATE lead_assignment_counter SET last_assigned = $1 WHERE role = 'Manager'",
//         [nextIndex]
//       );
//     }

//     // Assign team lead (round-robin)
//     if (teamLeads.rows.length > 0) {
//       const nextIndex = (counters['Team Lead'] + 1) % teamLeads.rows.length;
//       teamLead = teamLeads.rows[nextIndex];
//       await pool.query(
//         "UPDATE lead_assignment_counter SET last_assigned = $1 WHERE role = 'Team Lead'",
//         [nextIndex]
//       );
//     }

//     // Assign sales executive (round-robin)
//     if (executives.rows.length > 0) {
//       const nextIndex = (counters['Sales Executive'] + 1) % executives.rows.length;
//       executive = executives.rows[nextIndex];
//       await pool.query(
//         "UPDATE lead_assignment_counter SET last_assigned = $1 WHERE role = 'Sales Executive'",
//         [nextIndex]
//       );
//     }

//     // Update lead with assigned users
//     if (manager || teamLead || executive) {
//       await pool.query(
//         `UPDATE leads 
//          SET manager_id = $1, 
//              teamlead_id = $2, 
//              salesexecutive_id = $3,
//              assigned_to = $4,
//              team_lead = $5,
//              updated_at = CURRENT_TIMESTAMP
//          WHERE id = $6`,
//         [
//           manager?.id || null,
//           teamLead?.id || null,
//           executive?.id || null,
//           executive?.name || 'Not Assigned',
//           teamLead?.name || 'Not Assigned',
//           leadId
//         ]
//       );
//     }

//     return {
//       manager: manager?.name || 'Not Assigned',
//       teamLead: teamLead?.name || 'Not Assigned',
//       executive: executive?.name || 'Not Assigned'
//     };

//   } catch (error) {
//     console.error("❌ Error in auto assignment:", error);
//     return {
//       manager: 'Not Assigned',
//       teamLead: 'Not Assigned',
//       executive: 'Not Assigned'
//     };
//   }
// };

// // ✅ Add a new lead with auto-assignment (FIXED: removed duplicate response)
// export const addLead = async (req, res) => {
//   const { name, phone, email, source, priority } = req.body;

//   try {
//     await ensureTables();

//     // Validate required fields
//     if (!name || !phone) {
//       return res.status(400).json({
//         success: false,
//         message: "Name and phone are required fields"
//       });
//     }

//     // STEP 1: Insert lead
//     const result = await pool.query(
//       `INSERT INTO leads (name, phone, email, source, priority)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING *`,
//       [name, phone || '', email || '', source || 'website', priority || 'warm']
//     );
//     const lead = result.rows[0];

//     // STEP 2: Auto-assign manager → team lead → sales executive
//     const assignment = await autoAssignLead(lead.id);

//     // STEP 3: Return success response (ONCE)
//     res.status(201).json({
//       success: true,
//       message: "Lead added and assigned successfully",
//       lead: {
//         ...lead,
//         assignedTo: assignment.executive,
//         team_lead: assignment.teamLead
//       },
//       assignment
//     });
//   } catch (error) {
//     console.error("❌ Error adding lead:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to add lead",
//       error: error.message,
//     });
//   }
// };

// // ✅ Get all leads with assigned user names (FIXED for frontend compatibility)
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
//         l.assigned_to as "assignedTo",
//         l.team_lead as "tl",
        
//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name

//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       ORDER BY l.created_at DESC;
//     `);

//     // Format the response to match frontend expectations
//     const formattedLeads = result.rows.map(lead => ({
//       id: lead.id,
//       name: lead.name,
//       phone: lead.phone,
//       email: lead.email,
//       source: lead.source,
//       assignedTo: lead.assignedTo || 'Not Assigned',
//       tl: lead.tl || 'Not Assigned',
//       priority: lead.priority || 'warm',
//       status: lead.priority ? lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1) : 'Warm',
//       lastContact: new Date(lead.created_at).toLocaleString(),
//       manager_name: lead.manager_name,
//       teamlead_name: lead.teamlead_name,
//       salesexecutive_name: lead.salesexecutive_name
//     }));

//     res.status(200).json({
//       success: true,
//       leads: formattedLeads,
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
//   const { name, phone, email, source, priority, assignedTo, tl } = req.body;

//   try {
//     await ensureTables();

//     // If assignedTo or tl is provided, we need to find the corresponding user IDs
//     let salesexecutive_id = null;
//     let teamlead_id = null;
    
//     if (assignedTo && assignedTo !== 'Not Assigned') {
//       const execResult = await pool.query(
//         "SELECT id FROM users WHERE name = $1 AND role = 'Sales Executive'",
//         [assignedTo]
//       );
//       if (execResult.rows.length > 0) {
//         salesexecutive_id = execResult.rows[0].id;
//       }
//     }
    
//     if (tl && tl !== 'Not Assigned') {
//       const tlResult = await pool.query(
//         "SELECT id FROM users WHERE name = $1 AND role = 'Team Lead'",
//         [tl]
//       );
//       if (tlResult.rows.length > 0) {
//         teamlead_id = tlResult.rows[0].id;
//       }
//     }

//     const result = await pool.query(
//       `UPDATE leads 
//        SET name = COALESCE($1, name), 
//            phone = COALESCE($2, phone), 
//            email = COALESCE($3, email), 
//            source = COALESCE($4, source), 
//            priority = COALESCE($5, priority),
//            assigned_to = COALESCE($6, assigned_to),
//            team_lead = COALESCE($7, team_lead),
//            salesexecutive_id = COALESCE($8, salesexecutive_id),
//            teamlead_id = COALESCE($9, teamlead_id),
//            updated_at = CURRENT_TIMESTAMP
//        WHERE id = $10
//        RETURNING *`,
//       [
//         name || null,
//         phone || null,
//         email || null,
//         source || null,
//         priority || null,
//         assignedTo || null,
//         tl || null,
//         salesexecutive_id || null,
//         teamlead_id || null,
//         id
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Lead not found" });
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
//       error: error.message,
//     });
//   }
// };

// // ✅ Get a single lead by ID
// export const getLeadById = async (req, res) => {
//   const { id } = req.params;

//   try {
//     await ensureTables();

//     const result = await pool.query(`
//       SELECT 
//         l.*,
//         m.name AS manager_name,
//         t.name AS teamlead_name,
//         e.name AS salesexecutive_name
//       FROM leads l
//       LEFT JOIN users m ON m.id = l.manager_id
//       LEFT JOIN users t ON t.id = l.teamlead_id
//       LEFT JOIN users e ON e.id = l.salesexecutive_id
//       WHERE l.id = $1
//     `, [id]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Lead not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       lead: result.rows[0]
//     });
//   } catch (error) {
//     console.error("❌ Error fetching lead:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch lead",
//       error: error.message
//     });
//   }
// };

// // ✅ Delete a lead
// export const deleteLead = async (req, res) => {
//   const { id } = req.params;

//   try {
//     await ensureTables();

//     const result = await pool.query(
//       "DELETE FROM leads WHERE id = $1 RETURNING *",
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Lead not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "Lead deleted successfully",
//       lead: result.rows[0]
//     });
//   } catch (error) {
//     console.error("❌ Error deleting lead:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to delete lead",
//       error: error.message
//     });
//   }
// };


import pool from "../database/db.js";
import { autoAssignLead } from "../services/leadAssignService.js";

// ✅ Ensure tables exist before use
const ensureTables = async () => {
  // Enable UUID generation
  await pool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

  // Leads table with assignment columns
  const createLeadsTable = `
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(100),
      source VARCHAR(50),
      priority VARCHAR(20),
      manager_id UUID,
      teamlead_id UUID,
      salesexecutive_id UUID,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await pool.query(createLeadsTable);

  // Lead assignment counter table for round-robin
  const createCounterTable = `
    CREATE TABLE IF NOT EXISTS lead_assignment_counter (
      role VARCHAR(50) PRIMARY KEY,
      last_assigned INT DEFAULT -1
    );
  `;
  await pool.query(createCounterTable);
};

// ✅ Add a new lead with auto-assignment
export const addLead = async (req, res) => {
  const { name, phone, email, source, priority } = req.body;

  try {
    await ensureTables(); // make sure all tables exist

    // STEP 1: Insert lead
    const result = await pool.query(
      `INSERT INTO leads (name, phone, email, source, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, phone, email, source, priority]
    );
    const lead = result.rows[0];

    // STEP 2: Auto-assign manager → team lead → sales executive
    const assignment = await autoAssignLead(lead.id);

res.status(201).json({
  success: true,
  message: "Lead added and assigned successfully",
  lead,
  assignedTo: assignment,
});


    // STEP 3: Return success response
    res.status(201).json({
      success: true,
      message: "Lead added and assigned successfully",
      lead,
      assignedTo: assignment,
    });
  } catch (error) {
    console.error("❌ Error adding lead:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add lead",
      error: error.message
    });
  }
};



// ✅ Get all leads with assigned user names
export const getAllLeads = async (req, res) => {
  try {
    await ensureTables();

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
      ORDER BY l.created_at DESC;
    `);

    res.status(200).json({
      success: true,
      leads: result.rows,
    });
  } catch (error) {
    console.error("❌ Error fetching leads:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch leads",
      error: error.message,
    });
  }
};


// ✅ Update a lead
export const updateLead = async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, source, priority } = req.body;

  try {
    await ensureTables();

    const result = await pool.query(
      `UPDATE leads 
       SET name = $1, phone = $2, email = $3, source = $4, priority = $5
       WHERE id = $6
       RETURNING *`,
      [name, phone, email, source, priority, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead: result.rows[0],
    });
  } catch (error) {
    console.error("❌ Error updating lead:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update lead",
      error: error.message
    });
  }
};


export const getLeadsByManager = async (req, res) => {
  const { managerId } = req.params;

  try {
    await ensureTables();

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
      WHERE l.manager_id = $1
      ORDER BY l.created_at DESC
    `, [managerId]);

    res.status(200).json({
      success: true,
      leads: result.rows,
    });

  } catch (error) {
    console.error("❌ Error fetching manager leads:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch manager leads",
    });
  }
};


export const getLeadsByTeamLead = async (req, res) => {
  const { teamLeadId } = req.params;

  try {
    await ensureTables();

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
      WHERE l.teamlead_id = $1
      ORDER BY l.created_at DESC
    `, [teamLeadId]);

    res.status(200).json({
      success: true,
      leads: result.rows,
    });

  } catch (error) {
    console.error("❌ Error fetching team lead leads:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch team lead leads",
    });
  }
};


export const getLeadsBySalesExecutive = async (req, res) => {
  const { salesExecutiveId } = req.params;

  try {
    await ensureTables();

    const result = await pool.query(
      `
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
      WHERE l.salesexecutive_id = $1
      ORDER BY l.created_at DESC
      `,
      [salesExecutiveId]
    );

    res.status(200).json({
      success: true,
      leads: result.rows,
    });
  } catch (error) {
    console.error("❌ Error fetching sales executive leads:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales executive leads",
    });
  }
};


