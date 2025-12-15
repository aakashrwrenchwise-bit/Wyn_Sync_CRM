import pool from "../database/db.js";

// 🧱 Create lead_activities table if it doesn't exist
const createLeadActivitiesTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS lead_activities (
        id SERIAL PRIMARY KEY,
        lead_id VARCHAR(255) NOT NULL,
        lead_name VARCHAR(255),
        type VARCHAR(50) NOT NULL CHECK (type IN ('call', 'email', 'whatsapp', 'note', 'meeting', 'task')),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        duration VARCHAR(50),
        status VARCHAR(50),
        author VARCHAR(100) DEFAULT 'Current User',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ Lead activities table ready");
    
    // Add index for faster queries
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_id 
      ON lead_activities(lead_id);
    `);
  } catch (err) {
    console.error("❌ Error creating lead_activities table:", err.message);
  }
};

// Immediately ensure table exists
createLeadActivitiesTable();

/* ======================================================
   📦 MODEL CLASS
====================================================== */
class LeadActivityModel {
  // Get all activities for a lead
  async getActivitiesByLeadId(leadId) {
    try {
      const result = await pool.query(
        `SELECT * FROM lead_activities 
         WHERE lead_id = $1 
         ORDER BY created_at DESC`,
        [leadId]
      );
      return result.rows;
    } catch (error) {
      console.error("Error fetching activities:", error);
      throw error;
    }
  }

  // Get single activity by ID
  async getActivityById(id) {
    try {
      const result = await pool.query(
        `SELECT * FROM lead_activities WHERE id = $1`,
        [id]
      );
      return result.rows[0];
    } catch (error) {
      console.error("Error fetching activity:", error);
      throw error;
    }
  }

  // Create new activity
  async createActivity(activityData) {
    try {
      const {
        lead_id,
        lead_name,
        type,
        title,
        description,
        duration,
        status,
        author,
        metadata
      } = activityData;

      const result = await pool.query(
        `INSERT INTO lead_activities 
         (lead_id, lead_name, type, title, description, duration, status, author, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          lead_id,
          lead_name,
          type,
          title,
          description,
          duration,
          status,
          author || "Current User",
          metadata || {}
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error("Error creating activity:", error);
      throw error;
    }
  }

  // Update activity
  async updateActivity(id, activityData) {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      // Build dynamic query based on provided fields
      Object.keys(activityData).forEach(key => {
        fields.push(`${key} = $${paramCount}`);
        values.push(activityData[key]);
        paramCount++;
      });

      fields.push(`updated_at = $${paramCount}`);
      values.push(new Date());

      values.push(id); // Add id as last parameter

      const result = await pool.query(
        `UPDATE lead_activities 
         SET ${fields.join(', ')} 
         WHERE id = $${paramCount + 1}
         RETURNING *`,
        values
      );
      
      return result.rows[0];
    } catch (error) {
      console.error("Error updating activity:", error);
      throw error;
    }
  }

  // Delete activity
  async deleteActivity(id) {
    try {
      const result = await pool.query(
        `DELETE FROM lead_activities WHERE id = $1 RETURNING *`,
        [id]
      );
      return result.rows[0];
    } catch (error) {
      console.error("Error deleting activity:", error);
      throw error;
    }
  }

  // Get activity stats for a lead
  async getActivityStats(leadId) {
    try {
      const result = await pool.query(
        `SELECT 
          type,
          COUNT(*) as count,
          MAX(created_at) as last_activity
         FROM lead_activities 
         WHERE lead_id = $1 
         GROUP BY type
         ORDER BY count DESC`,
        [leadId]
      );
      return result.rows;
    } catch (error) {
      console.error("Error fetching activity stats:", error);
      throw error;
    }
  }

  // Get recent activities across all leads (for dashboard)
  async getRecentActivities(limit = 10) {
    try {
      const result = await pool.query(
        `SELECT * FROM lead_activities 
         ORDER BY created_at DESC 
         LIMIT $1`,
        [limit]
      );
      return result.rows;
    } catch (error) {
      console.error("Error fetching recent activities:", error);
      throw error;
    }
  }

  // Get activities with pagination
  async getActivitiesWithPagination(leadId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      const result = await pool.query(
        `SELECT * FROM lead_activities 
         WHERE lead_id = $1 
         ORDER BY created_at DESC 
         LIMIT $2 OFFSET $3`,
        [leadId, limit, offset]
      );
      
      const countResult = await pool.query(
        `SELECT COUNT(*) FROM lead_activities WHERE lead_id = $1`,
        [leadId]
      );
      
      return {
        activities: result.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      };
    } catch (error) {
      console.error("Error fetching activities with pagination:", error);
      throw error;
    }
  }

  // Search activities
  async searchActivities(leadId, searchTerm) {
    try {
      const result = await pool.query(
        `SELECT * FROM lead_activities 
         WHERE lead_id = $1 
         AND (
           title ILIKE $2 
           OR description ILIKE $2 
           OR author ILIKE $2
         )
         ORDER BY created_at DESC`,
        [leadId, `%${searchTerm}%`]
      );
      return result.rows;
    } catch (error) {
      console.error("Error searching activities:", error);
      throw error;
    }
  }

  // Get activities by type
  async getActivitiesByType(leadId, type) {
    try {
      const result = await pool.query(
        `SELECT * FROM lead_activities 
         WHERE lead_id = $1 AND type = $2 
         ORDER BY created_at DESC`,
        [leadId, type]
      );
      return result.rows;
    } catch (error) {
      console.error("Error fetching activities by type:", error);
      throw error;
    }
  }

  // Get activities count by date range
  async getActivitiesCountByDateRange(leadId, startDate, endDate) {
    try {
      const result = await pool.query(
        `SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
         FROM lead_activities 
         WHERE lead_id = $1 
         AND created_at >= $2 
         AND created_at <= $3
         GROUP BY DATE(created_at)
         ORDER BY date`,
        [leadId, startDate, endDate]
      );
      return result.rows;
    } catch (error) {
      console.error("Error fetching activities count by date:", error);
      throw error;
    }
  }
}

// Export an instance of the model
export default new LeadActivityModel();


/* ======================================================
   📦 CONTROLLER CLASS
====================================================== */
class LeadActivityController {
  // 📜 Get all activities for a lead
  async getActivitiesByLead(req, res) {
    try {
      const { leadId } = req.params;
      
      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activities = await leadActivityModel.getActivitiesByLeadId(leadId);
      
      res.status(200).json({
        success: true,
        data: activities,
        count: activities.length
      });
    } catch (error) {
      console.error("❌ Error fetching activities:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching activities", 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined 
      });
    }
  }

  // 📜 Get activities with pagination
  async getActivitiesPaginated(req, res) {
    try {
      const { leadId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      
      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const result = await leadActivityModel.getActivitiesWithPagination(
        leadId, 
        parseInt(page), 
        parseInt(limit)
      );
      
      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error("❌ Error fetching paginated activities:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching activities" 
      });
    }
  }

  // 👁️ Get single activity by ID
  async getActivity(req, res) {
    try {
      const { id } = req.params;
      
      const activity = await leadActivityModel.getActivityById(id);
      
      if (!activity) {
        return res.status(404).json({ 
          success: false, 
          message: "Activity not found" 
        });
      }
      
      res.status(200).json({
        success: true,
        data: activity
      });
    } catch (error) {
      console.error("❌ Error fetching activity:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching activity" 
      });
    }
  }

  // 🔍 Search activities
  async searchActivities(req, res) {
    try {
      const { leadId } = req.params;
      const { q } = req.query;
      
      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      if (!q) {
        return res.status(400).json({ 
          success: false, 
          message: "Search query is required" 
        });
      }

      const activities = await leadActivityModel.searchActivities(leadId, q);
      
      res.status(200).json({
        success: true,
        data: activities,
        count: activities.length
      });
    } catch (error) {
      console.error("❌ Error searching activities:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error searching activities" 
      });
    }
  }

  // ➕ Create a new activity
  async createActivity(req, res) {
    try {
      const {
        leadId,
        leadName,
        type,
        title,
        description,
        duration,
        status,
        author,
        metadata
      } = req.body;

      // Validate required fields
      if (!leadId || !type || !title) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID, type, and title are required" 
        });
      }

      // Validate activity type
      const validTypes = ['call', 'email', 'whatsapp', 'note', 'meeting', 'task'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ 
          success: false, 
          message: `Invalid activity type. Must be one of: ${validTypes.join(', ')}` 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type,
        title,
        description,
        duration,
        status,
        author,
        metadata
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Activity created successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error creating activity:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error creating activity" 
      });
    }
  }

  // ✏️ Update an activity
  async updateActivity(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if activity exists
      const existingActivity = await leadActivityModel.getActivityById(id);
      if (!existingActivity) {
        return res.status(404).json({ 
          success: false, 
          message: "Activity not found" 
        });
      }

      // Validate activity type if provided in update
      if (updateData.type) {
        const validTypes = ['call', 'email', 'whatsapp', 'note', 'meeting', 'task'];
        if (!validTypes.includes(updateData.type)) {
          return res.status(400).json({ 
            success: false, 
            message: `Invalid activity type. Must be one of: ${validTypes.join(', ')}` 
          });
        }
      }

      const updatedActivity = await leadActivityModel.updateActivity(id, updateData);
      
      res.status(200).json({
        success: true,
        message: "Activity updated successfully",
        data: updatedActivity
      });
    } catch (error) {
      console.error("❌ Error updating activity:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error updating activity" 
      });
    }
  }

  // ❌ Delete an activity
  async deleteActivity(req, res) {
    try {
      const { id } = req.params;

      // Check if activity exists
      const existingActivity = await leadActivityModel.getActivityById(id);
      if (!existingActivity) {
        return res.status(404).json({ 
          success: false, 
          message: "Activity not found" 
        });
      }

      await leadActivityModel.deleteActivity(id);
      
      res.status(200).json({
        success: true,
        message: "Activity deleted successfully"
      });
    } catch (error) {
      console.error("❌ Error deleting activity:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error deleting activity" 
      });
    }
  }

  // 📊 Get activity statistics for a lead
  async getActivityStats(req, res) {
    try {
      const { leadId } = req.params;
      
      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const stats = await leadActivityModel.getActivityStats(leadId);
      
      res.status(200).json({
        success: true,
        data: stats,
        total: stats.reduce((sum, item) => sum + parseInt(item.count), 0)
      });
    } catch (error) {
      console.error("❌ Error fetching activity stats:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching activity stats" 
      });
    }
  }

  // 📈 Get recent activities across all leads (for dashboard)
  async getRecentActivities(req, res) {
    try {
      const { limit } = req.query;
      const activitiesLimit = limit ? parseInt(limit) : 10;
      
      const activities = await leadActivityModel.getRecentActivities(activitiesLimit);
      
      res.status(200).json({
        success: true,
        data: activities,
        count: activities.length
      });
    } catch (error) {
      console.error("❌ Error fetching recent activities:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching recent activities" 
      });
    }
  }

  // 📅 Get activities by date range
  async getActivitiesByDateRange(req, res) {
    try {
      const { leadId } = req.params;
      const { startDate, endDate } = req.query;
      
      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      if (!startDate || !endDate) {
        return res.status(400).json({ 
          success: false, 
          message: "Start date and end date are required" 
        });
      }

      const activities = await leadActivityModel.getActivitiesCountByDateRange(
        leadId, 
        startDate, 
        endDate
      );
      
      res.status(200).json({
        success: true,
        data: activities
      });
    } catch (error) {
      console.error("❌ Error fetching activities by date range:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error fetching activities" 
      });
    }
  }

  // 📞 Log a call activity (convenience endpoint)
  async logCall(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "Call with lead",
        description,
        duration,
        status = "Completed",
        author
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'call',
        title,
        description,
        duration,
        status,
        author
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Call logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging call:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error logging call" 
      });
    }
  }

  // 📧 Log an email activity (convenience endpoint)
  async logEmail(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "Email to lead",
        description,
        status = "Sent",
        author
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'email',
        title,
        description,
        status,
        author
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Email logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging email:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error logging email" 
      });
    }
  }

  // 💬 Log a WhatsApp activity (convenience endpoint)
  async logWhatsApp(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "WhatsApp message",
        description,
        status = "Sent",
        author
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'whatsapp',
        title,
        description,
        status,
        author
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "WhatsApp message logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging WhatsApp:", error.message);
      res.status(500).json({ 
        success: false, 
          message: "Error logging WhatsApp message" 
      });
    }
  }

  // 📝 Log a note activity (convenience endpoint)
  async logNote(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "Note added",
        description,
        author
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'note',
        title,
        description,
        author
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Note logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging note:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error logging note" 
      });
    }
  }

  // 📅 Log a meeting activity (convenience endpoint)
  async logMeeting(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "Meeting scheduled",
        description,
        duration,
        status = "Scheduled",
        author,
        metadata
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'meeting',
        title,
        description,
        duration,
        status,
        author,
        metadata
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Meeting logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging meeting:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error logging meeting" 
      });
    }
  }

  // ✅ Log a task activity (convenience endpoint)
  async logTask(req, res) {
    try {
      const {
        leadId,
        leadName,
        title = "Task created",
        description,
        status = "Pending",
        author,
        metadata
      } = req.body;

      if (!leadId) {
        return res.status(400).json({ 
          success: false, 
          message: "Lead ID is required" 
        });
      }

      const activityData = {
        lead_id: leadId,
        lead_name: leadName,
        type: 'task',
        title,
        description,
        status,
        author,
        metadata
      };

      const newActivity = await leadActivityModel.createActivity(activityData);
      
      res.status(201).json({
        success: true,
        message: "Task logged successfully",
        data: newActivity
      });
    } catch (error) {
      console.error("❌ Error logging task:", error.message);
      res.status(500).json({ 
        success: false, 
        message: "Error logging task" 
      });
    }
  }
}

// Export an instance of the controller
