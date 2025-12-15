// import express from 'express';
// import {addUser, deleteUser, getAllLeaders, getAllLeads,getAllUsers, updateUser } from '../controller/userController.js';

// const userRouter = express.Router();

// // POST route to add a user
// userRouter.post('/add', addUser);
// userRouter.get('/getAllUsers', getAllUsers);
// userRouter.get('/getAllLeads',getAllLeads);

// userRouter.get("/leaders", getAllLeaders);
// userRouter.delete("/delete/:id", deleteUser);
// userRouter.put("/update/:id", updateUser);

// export default userRouter;




//==================Updated-user-route==========

// import express from 'express';
// import {addUser, deleteUser, getAllLeaders, getAllLeads,getAllUsers, updateUser,getAllTeamLeads, getAllExecutives} from '../controller/userController.js';

// const userRouter = express.Router();

// // POST route to add a user
// userRouter.post('/add', addUser);
// userRouter.get('/getAllUsers', getAllUsers);
// userRouter.get('/getAllLeads',getAllLeads);

// userRouter.get("/leaders", getAllLeaders);
// userRouter.delete("/delete/:id", deleteUser);
// userRouter.put("/update/:id", updateUser);

// userRouter.get("/teamLeads", getAllTeamLeads);
// userRouter.get("/executives", getAllExecutives);

// export default userRouter;





// In userRouter.js (or wherever you define your user routes)
import express from 'express';
import {
    addUser,
    deleteUser,
    getAllLeaders,
    getAllLeads,
    getAllUsers,
    updateUser,
    getAllTeamLeads,
    getAllExecutives,
    getAllTemplates, // You will need to create this controller
    getUsersByManager
} from '../controller/userController.js';

const userRouter = express.Router();

// Existing routes...
userRouter.post('/add', addUser);
userRouter.get('/getAllUsers', getAllUsers);
userRouter.get('/getAllLeads', getAllLeads);
userRouter.get("/leaders", getAllLeaders);
userRouter.delete("/delete/:id", deleteUser);
userRouter.put("/update/:id", updateUser);

// Fix the route names to match the frontend's requests
userRouter.get("/getAllTeamLeads", getAllTeamLeads); // Changed from "teamLeads"
userRouter.get("/getAllExecutives", getAllExecutives); // Changed from "executives"

// Add the missing route for email templates
userRouter.get("/getAllTemplates", getAllTemplates);

// ---------------- NEW: Users under a specific manager ----------------
userRouter.get("/manager/:managerId", getUsersByManager); 

export default userRouter;