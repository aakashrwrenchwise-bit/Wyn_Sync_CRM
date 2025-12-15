// ===== first-route====
// import express from "express";
// import {
//     addLead,
//     getAllLeads,
//     getLeadById,
//     updateLead,
//     updateLeadStage,
//     updateLeadStatus,
//     deleteLead,
//     searchLeads,
//     getLeadsByStatus,
//     getLeadsByStage,
//     getLeadsByPriority
// } from "../controller/leadController.js";

// const leadRouter = express.Router();

// // POST new lead
// leadRouter.post("/add", addLead);

// // GET all leads
// leadRouter.get("/all", getAllLeads);

// // PUT update lead details
// leadRouter.put("/update/:id", updateLead);

// // PUT update lead stage (pipeline)
// leadRouter.put("/updateStage/:id", updateLeadStage);

// // PUT update lead status (updatestatus field)
// leadRouter.put("/updateStatus/:id", updateLeadStatus);

// // DELETE lead
// leadRouter.delete("/delete/:id", deleteLead);

// // GET single lead
// leadRouter.get("/single/:id", getLeadById);

// // SEARCH leads
// leadRouter.get("/search", searchLeads);

// // GET leads by status
// leadRouter.get("/status/:status", getLeadsByStatus);

// // GET leads by stage
// leadRouter.get("/stage/:stage", getLeadsByStage);

// // GET leads by priority
// leadRouter.get("/priority/:priority", getLeadsByPriority);

// export default leadRouter;




//========second-route============
// import express from "express";
// import { addLead, getAllLeads, getLeadById, updateLead, updateLeadStage } from "../controller/leadController.js";

// const leadRouter = express.Router();

// // POST new lead
// leadRouter.post("/add", addLead);

// // GET all leads
// leadRouter.get("/all", getAllLeads);

// // PUT update lead
// leadRouter.put("/update/:id", updateLead);


// // ✅ Update lead stage
// leadRouter.put("/updateStage/:id", updateLeadStage);

// //single lead
// leadRouter.get("/single/:id", getLeadById); // ✅ single lead

// export default leadRouter;



//=======third-updated-route=================

// import express from "express";
// import { addLead, getAllLeads, updateLead } from "../controller/leadController.js";

// const leadRouter = express.Router();

// // POST new lead
// leadRouter.post("/add", addLead);

// // GET all leads
// leadRouter.get("/all", getAllLeads);

// // PUT update lead
// leadRouter.put("/update/:id", updateLead);

// export default leadRouter;



import express from "express";
import { 
  addLead, 
  getAllLeads, 
  updateLead, 
  getLeadsByManager,
  getLeadsByTeamLead,
  getLeadsBySalesExecutive
  
} from "../controller/leadController.js";

const leadRouter = express.Router();

// POST new lead
leadRouter.post("/add", addLead);

// GET all leads
leadRouter.get("/all", getAllLeads);

// GET single lead by ID
// leadRouter.get("/:id", getLeadById);

// PUT update lead
leadRouter.put("/update/:id", updateLead);

// DELETE lead
// leadRouter.delete("/delete/:id", deleteLead);

// GET leads for specific manager
leadRouter.get("/manager/:managerId", getLeadsByManager);

leadRouter.get("/teamlead/:teamLeadId", getLeadsByTeamLead);

leadRouter.get("/salesexecutive/:salesExecutiveId", getLeadsBySalesExecutive);


export default leadRouter;