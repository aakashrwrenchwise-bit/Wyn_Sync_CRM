import pool from "../database/db.js";

// ================== USER FUNCTIONS ==================
// export const addUser = async (req, res) => {
//   const {
//     name,
//     email,
//     password,
//     role,
//     reports_to,
//     status
//   } = req.body;

//   const allowedRoles = ["Admin","CEO", "Manager", "Team Lead", "Sales Executive"];
//   if (!allowedRoles.includes(role)) {
//     return res.status(400).json({
//       success: false,
//       message: `Invalid role. Allowed roles: ${allowedRoles.join(", ")}`
//     });
//   }

//   try {
//     const insertQuery = `
//       INSERT INTO users (name, email, password, role, reports_to, status)
//       VALUES ($1, $2, $3, $4, $5, $6)
//       RETURNING *;
//     `;

//     const values = [
//       name,
//       email,
//       password,
//       role,
//       reports_to || null,   // ✅ SINGLE SOURCE OF TRUTH
//       status || "active"
//     ];

//     const result = await pool.query(insertQuery, values);

//     return res.status(201).json({
//       success: true,
//       message: "User added successfully",
//       user: result.rows[0]
//     });

//   } catch (error) {
//     console.error("❌ Error adding user:", error.message);

//     if (error.code === "23505") {
//       return res.status(400).json({
//         success: false,
//         message: "Email already exists"
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error"
//     });
//   }
// };

export const addUser = async (req, res) => {
  const { name, email, password, role, reports_to, status } = req.body;

  const allowedRoles = [
    "Admin",
    "CEO",
    "Manager",
    "Team Lead",
    "Sales Executive",
  ];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      message: `Invalid role`,
    });
  }

  // ✅ ROLE-BASED reports_to VALIDATION
  if (["Team Lead","Sales Executive"].includes(role) && !reports_to) {
    return res.status(400).json({
      success: false,
      message: `${role} must have reports_to`,
    });
  }

  if (["CEO", "Admin"].includes(role) && reports_to) {
    return res.status(400).json({
      success: false,
      message: `${role} cannot have reports_to`,
    });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO users (name, email, password, role, reports_to, status)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *
      `,
      [
        name,
        email,
        password,
        role,
        reports_to ?? null, // ✅ CORRECT
        status ?? "active",
      ]
    );

    res.status(201).json({
      success: true,
      user: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Add user error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role, reports_to, status } = req.body;

  try {
    const updateQuery = `
      UPDATE users
      SET 
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        password = COALESCE($3, password),
        role = COALESCE($4, role),
        reports_to = $5,
        status = COALESCE($6, status)
      WHERE id = $7
      RETURNING *;
    `;

    const values = [
      name || null,
      email || null,
      password || null,
      role || null,
      reports_to || null, // UUID ONLY
      status || null,
      id,
    ];

    const result = await pool.query(updateQuery, values);

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const deleteQuery = `DELETE FROM users WHERE id = $1 RETURNING *;`;
    const result = await pool.query(deleteQuery, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      deletedUser: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const query = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.password,
        u.role,
        u.status,
        u.reports_to,
        u.created_at,
        leader.name AS reports_to_name,
        leader.role AS reports_to_role
      FROM users u
      LEFT JOIN users leader
        ON leader.id = u.reports_to::uuid
      ORDER BY u.created_at DESC;
    `;

    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      users: result.rows,
    });
  } catch (error) {
    console.error("❌ Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getAllLeaders = async (req, res) => {
  try {
    const leadersQuery = `
      SELECT id, name, role, email 
      FROM users
      WHERE role IN ('Manager', 'Team Lead', 'CEO', 'COO', 'CTO','Admin');
    `;

    const result = await pool.query(leadersQuery);

    res.status(200).json({
      success: true,
      leaders: result.rows,
    });
  } catch (error) {
    console.error("Error fetching leaders:", error);
    res.status(500).json({ success: false, message: "Error fetching leaders" });
  }
};

// ================== LEAD FUNCTIONS ==================
// FIXED: Query the correct table (users instead of test)
export const getAllLeads = async (req, res) => {
  try {
    // const result = await pool.query('SELECT * FROM users WHERE role = $1 ORDER BY name ASC', ['Sales Executive']);
    const result = await pool.query("SELECT * FROM users WHERE role = $1", [
      "Sales Executive",
    ]);
    res.status(200).json({
      success: true,
      message: "All leads fetched successfully",
      leads: result.rows,
    });
  } catch (err) {
    console.error("❌ Error fetching leads:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch leads",
    });
  }
};

// FIXED: Changed role from 'TL' to 'Team Lead'
export const getAllTeamLeads = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name FROM users WHERE role = $1 ORDER BY name ASC",
      ["Team Lead"] // Changed from 'TL' to 'Team Lead'
    );

    res.status(200).json({
      success: true,
      message: "All Team Leads fetched successfully",
      teamLeads: result.rows,
    });
  } catch (err) {
    console.error("❌ Error fetching Team Leads:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch Team Leads",
    });
  }
};

export const getAllExecutives = async (req, res) => {
  try {
    const result = await pool.query(
      // 'SELECT id, name FROM users WHERE role = $1 ORDER BY name ASC',
      "SELECT id, name FROM users WHERE role = $1",
      ["Sales Executive"]
    );

    res.status(200).json({
      success: true,
      message: "All Executives fetched successfully",
      executives: result.rows,
    });
  } catch (err) {
    console.error("❌ Error fetching Executives:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch Executives",
    });
  }
};

// ================== NEW: EMAIL TEMPLATES FUNCTION ==================
// NEW FUNCTION: Fetch email templates from the database
export const getAllTemplates = async (req, res) => {
  try {
    // First, ensure the email_templates table exists
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS email_templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(100) NOT NULL,
        subject VARCHAR(200) NOT NULL,
        content TEXT NOT NULL,
        category VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await pool.query(createTableQuery);

    // Check if table is empty and insert sample templates if needed
    const checkEmptyQuery = `SELECT COUNT(*) FROM email_templates`;
    const countResult = await pool.query(checkEmptyQuery);

    if (parseInt(countResult.rows[0].count) === 0) {
      // Insert sample templates
      const sampleTemplates = [
        {
          title: "Welcome Email",
          subject: "Welcome to Our Platform! 🎉",
          content: `Dear [Name],\n\nThank you for signing up with NovaTrack CRM. We're excited to help you manage leads, automate tasks, and grow your business faster.\n\nLogin to your dashboard:\n👉 https://novatrackcrm.com/login\n\nIf you need any support, feel free to reach out.\n\nWarm regards,\nAadhira\nNovaTrack CRM`,
          category: "onboarding",
        },
        {
          title: "Follow-up Email",
          subject: "Quick Follow-Up – Need Help with Activation?",
          content: `Hi [Name],\n\nJust checking in — we noticed you haven't completed your SkyFlow CRM activation yet.\n\nHere's your payment link again:\n👉 https://skyflowcrm.com/pay/SF22910\n\nIf you want a quick demo, reply YES.\n\nThanks,\n[Your Name]\nSkyFlow CRM`,
          category: "followup",
        },
        {
          title: "Payment Reminder",
          subject: "Your Payment Link – Activate Your Account",
          content: `Dear [Name],\n\nHere is your payment link to activate your LeadSprout CRM subscription:\n\n👉 https://leadsproutcrm.com/pay/LS48392\n\nOnce the payment is completed, your account will be activated instantly.\n\nBest regards,\n[Your Name]\nLeadSprout CRM`,
          category: "payment",
        },
      ];

      for (const template of sampleTemplates) {
        await pool.query(
          `INSERT INTO email_templates (title, subject, content, category) 
           VALUES ($1, $2, $3, $4)`,
          [
            template.title,
            template.subject,
            template.content,
            template.category,
          ]
        );
      }
    }

    // Fetch all templates
    const result = await pool.query(
      "SELECT id, title, subject, content, category FROM email_templates ORDER BY title ASC"
    );

    res.status(200).json({
      success: true,
      message: "Email templates fetched successfully",
      templates: result.rows,
    });
  } catch (err) {
    console.error("❌ Error fetching email templates:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch email templates",
      error: err.message,
    });
  }
};

export const getUsersByManager = async (req, res) => {
  const { managerId } = req.params;

  try {
    // 1️⃣ Get direct reports (TLs)
    const tlQuery = `
      SELECT id, name, email, role, status, reports_to
      FROM users
      WHERE reports_to = $1
      ORDER BY name ASC
    `;
    const tlResult = await pool.query(tlQuery, [managerId]);
    const tls = tlResult.rows;

    // 2️⃣ Get Sales Executives under those TLs
    let salesExecs = [];
    if (tls.length > 0) {
      const tlIds = tls.map((tl) => tl.id);
      const execQuery = `
        SELECT id, name, email, role, status, reports_to
        FROM users
        WHERE reports_to::uuid = ANY($1::uuid[])
        ORDER BY name ASC
      `;
      const execResult = await pool.query(execQuery, [tlIds]);
      salesExecs = execResult.rows;
    }

    // Combine TLs and Sales Executives
    const allUsers = [...tls, ...salesExecs];

    res.status(200).json({
      success: true,
      users: allUsers,
    });
  } catch (err) {
    console.error("❌ Error fetching users by manager:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
