import express from "express";
import leadActivityController from "../controllers/leadActivityController.js";

const router = express.Router();

// 📜 Get all activities for a specific lead
router.get("/lead/:leadId", leadActivityController.getActivitiesByLead);

// 📜 Get activities with pagination
router.get("/lead/:leadId/paginated", leadActivityController.getActivitiesPaginated);

// 🔍 Search activities
router.get("/lead/:leadId/search", leadActivityController.searchActivities);

// 📊 Get activity statistics for a lead
router.get("/stats/:leadId", leadActivityController.getActivityStats);

// 📅 Get activities by date range
router.get("/lead/:leadId/date-range", leadActivityController.getActivitiesByDateRange);

// 📈 Get recent activities across all leads (for dashboard)
router.get("/recent", leadActivityController.getRecentActivities);

// 👁️ Get a single activity by ID
router.get("/:id", leadActivityController.getActivity);

// ➕ Create a new activity
router.post("/", leadActivityController.createActivity);

// 📞 Log a call activity (convenience endpoint)
router.post("/log-call", leadActivityController.logCall);

// 📧 Log an email activity (convenience endpoint)
router.post("/log-email", leadActivityController.logEmail);

// 💬 Log a WhatsApp activity (convenience endpoint)
router.post("/log-whatsapp", leadActivityController.logWhatsApp);

// 📝 Log a note activity (convenience endpoint)
router.post("/log-note", leadActivityController.logNote);

// 📅 Log a meeting activity (convenience endpoint)
router.post("/log-meeting", leadActivityController.logMeeting);

// ✅ Log a task activity (convenience endpoint)
router.post("/log-task", leadActivityController.logTask);

// ✏️ Update an activity
router.put("/:id", leadActivityController.updateActivity);

// ❌ Delete an activity
router.delete("/:id", leadActivityController.deleteActivity);

export default router;