// routes/callRoutes.js
import express from "express";
import { saveCall, makeCall } from "../controller/callController.js";

const callrouter = express.Router();

// POST /api/call/make
callrouter.post("/make", makeCall);

// POST /api/call/save
callrouter.post("/save", saveCall);

export default callrouter;
