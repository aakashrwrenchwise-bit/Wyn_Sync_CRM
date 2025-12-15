import pool from "../database/db.js";

const getNextIndex = async (role, listLength) => {
  if (listLength === 0) {
    return 0;
  }

  const selectResult = await pool.query(
    `SELECT last_assigned FROM lead_assignment_counter WHERE role=$1`,
    [role]
  );

  let lastAssigned;

  if (selectResult.rows.length === 0) {
    lastAssigned = -1;

    await pool.query(
      `INSERT INTO lead_assignment_counter (role, last_assigned)
       VALUES ($1, $2)`,
      [role, lastAssigned]
    );
  } else {
    lastAssigned = selectResult.rows[0].last_assigned;
  }

  let nextIndex = (lastAssigned + 1) % listLength;

  await pool.query(
    `UPDATE lead_assignment_counter SET last_assigned=$1 WHERE role=$2`,
    [nextIndex, role]
  );

  return nextIndex;
};


// NEW SIMPLE ROUND-ROBIN LOGIC
// export const autoAssignLead = async (leadId) => {
//   // 1. Get all Sales Executives
//   const execRes = await pool.query(`
//     SELECT id FROM users WHERE role='Sales Executive'
//   `);

//   const execs = execRes.rows;
//   if (execs.length === 0) {
//     throw new Error("No Sales Executives available");
//   }

//   // 2. Round-robin index for Sales Executives
//   const execIndex = await getNextIndex("Sales Executive", execs.length);
//   const execId = execs[execIndex].id;

//   // 3. Assign the executive to the lead
//   await pool.query(
//     `UPDATE leads 
//      SET salesexecutive_id=$1
//      WHERE id=$2`,
//     [execId, leadId]
//   );

//   return { execId };
// };

export const autoAssignLead = async (leadId) => {

  // 1. Fetch all Sales Executives
  const execRes = await pool.query(`
    SELECT id, reports_to 
    FROM users 
    WHERE role='Sales Executive'
  `);

  const execs = execRes.rows;
  if (execs.length === 0) {
    throw new Error("No Sales Executives available");
  }

  // 2. Round robin index
  const execIndex = await getNextIndex("Sales Executive", execs.length);
  const exec = execs[execIndex]; // executive row

  const salesExecId = exec.id;
  const teamLeadId = exec.reports_to || null;

  let managerId = null;

  // 3. Get Manager of Team Lead
  if (teamLeadId) {
    const tlRes = await pool.query(
      `SELECT reports_to FROM users WHERE id = $1`,
      [teamLeadId]
    );
    managerId = tlRes.rows[0]?.reports_to || null;
  }

  // 4. Update LEADS TABLE
  await pool.query(
    `UPDATE leads
     SET 
       salesexecutive_id = $1,
       teamlead_id = $2,
       manager_id = $3
     WHERE id = $4`,
    [salesExecId, teamLeadId, managerId, leadId]
  );

  return {
    salesExecId,
    teamLeadId,
    managerId,
  };
};