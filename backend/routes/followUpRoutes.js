// routes/followUpRoutes.js
import express from "express";
import {
  getFollowUps,
  addFollowUp,
  deleteFollowUp,
} from "../controller/followUpController.js";

const followUprouter = express.Router();

// GET follow-ups for a specific lead: /api/followups/:leadId
followUprouter.get("/:leadId", getFollowUps);

// POST new follow-up for a lead
followUprouter.post("/", addFollowUp);

// DELETE a follow-up by id
followUprouter.delete("/:id", deleteFollowUp);

export default followUprouter;
