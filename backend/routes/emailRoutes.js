// backend/routes/emailRoutes.js
import express from 'express';
import multer from 'multer';
import { sendEmail } from '../controller/emailController.js';

const emailrouter = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// POST /api/sendEmail
emailrouter.post('/sendEmail', upload.single('attachment'), sendEmail);

export default emailrouter;
