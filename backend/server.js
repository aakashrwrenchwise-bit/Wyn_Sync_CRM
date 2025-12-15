import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import './database/db.js';
import userRoutes from './routes/userRoutes.js';
import { loginUser } from './controller/loginController.js';
import loginRouter from './routes/LogIn.js';
import leadRouter from './routes/leadRoutes.js';
import emailrouter from './routes/emailRoutes.js';
import whatsapprouter from './routes/whatsappRoutes.js';
import callrouter from './routes/callRoutes.js';
import followUprouter from './routes/followUpRoutes.js';
import noteRoutes from "./routes/noteRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // for parsing JSON data

// Routes
app.use('/api/login', loginRouter);
app.use('/api/users', userRoutes);

//admin lead routes
app.use('/api/lead',leadRouter)

//email
app.use('/api/email', emailrouter);
app.use("/api/whatsapp", whatsapprouter);
app.use("/api/call", callrouter)

//follow-up
app.use('/api/followups', followUprouter);

//notes
app.use("/api/notes", noteRoutes);

app.get('/', (req, res) => {
  res.send("CRM BACKEND SERVER RUN");
});

// Server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
