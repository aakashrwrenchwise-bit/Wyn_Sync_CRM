import express from "express";
import noteController from "../controller/addNotesController.js"; // ✅ Make sure file exists here

const noteRoutes = express.Router();

// ➕ Add new note
noteRoutes.post("/", noteController.addNote);

// 📜 Get all notes for a lead
noteRoutes.get("/:leadId", noteController.getNotesByLead);

// ❌ Delete a note by ID
noteRoutes.delete("/:id", noteController.deleteNote);

export default noteRoutes;
