const db = require('../db');

exports.getVolunteers = async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT v.id, u.name, v.skills, v.assets, v.reputation_score, v.current_lat, v.current_lng, v.is_available
      FROM volunteers v
      JOIN users u ON v.user_id = u.id
      WHERE v.is_available = true
    `);
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
};

exports.assignTask = async (req, res) => {
  const { incident_id, volunteer_id, description } = req.body;
  try {
    const { rows } = await db.query(`
      INSERT INTO tasks (incident_id, volunteer_id, description)
      VALUES ($1, $2, $3) RETURNING id
    `, [incident_id, volunteer_id, description]);
    
    // Notify volunteer via WebSocket (assuming room/socket mapped to volunteer_id)
    req.io.emit(`volunteer_task_${volunteer_id}`, {
      task_id: rows[0].id,
      incident_id,
      description
    });
    
    res.status(201).json({ success: true, task_id: rows[0].id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to assign task' });
  }
};
