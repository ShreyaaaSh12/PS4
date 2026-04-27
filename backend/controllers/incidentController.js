const db = require('../db');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

exports.reportIncident = async (req, res) => {
  const { text, lat, lng, media_url, reporter_id } = req.body;
  
  try {
    // 1. Send to ML Service for analysis
    const analyzeRes = await axios.post(`${ML_SERVICE_URL}/api/v1/analyze-incident`, {
      text, lat, lng
    });
    
    const extracted = analyzeRes.data.extracted_data;
    
    // 2. Fetch existing incidents to check for clusters (simplified)
    const { rows: existingIncidents } = await db.query(
      `SELECT id, type, lat, lng, urgency_level FROM incidents WHERE status = 'open'`
    );
    
    // Format for ML clustering
    const clusterReq = {
      new_incident: { description: text, lat, lng },
      existing_incidents: existingIncidents.map(inc => ({
        description: inc.type, // in reality, you'd use raw_text
        lat: inc.lat,
        lng: inc.lng,
        id: inc.id
      }))
    };
    
    const clusterRes = await axios.post(`${ML_SERVICE_URL}/api/v1/cluster`, clusterReq);
    
    let incidentId;
    let isNew = true;
    
    if (clusterRes.data.is_duplicate) {
      // It's a duplicate, assign to master incident
      const masterIndex = clusterRes.data.master_index;
      incidentId = existingIncidents[masterIndex].id;
      isNew = false;
    } else {
      // 3. Create new incident
      const insertIncidentQuery = `
        INSERT INTO incidents (type, lat, lng, urgency_level, people_affected, resources_needed, priority_score)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
      `;
      const values = [
        extracted.disaster_type || 'Unknown',
        lat,
        lng,
        extracted.urgency_level || 'Medium',
        extracted.people_affected || 0,
        extracted.resources_needed || [],
        extracted.priority_score || 50.0
      ];
      const newInc = await db.query(insertIncidentQuery, values);
      incidentId = newInc.rows[0].id;
    }
    
    // 4. Save the report itself
    await db.query(
      `INSERT INTO incident_reports (incident_id, reporter_id, raw_text, media_url, gemini_extracted_data)
       VALUES ($1, $2, $3, $4, $5)`,
      [incidentId, reporter_id || null, text, media_url, extracted]
    );

    // 5. Emit WebSocket event for real-time map update
    if (isNew) {
      req.io.emit('new_incident', {
        id: incidentId,
        type: extracted.disaster_type,
        lat, lng,
        urgency_level: extracted.urgency_level
      });
    } else {
      req.io.emit('incident_updated', { id: incidentId });
    }

    res.status(201).json({ success: true, incidentId, isNew, extracted });

  } catch (error) {
    console.error('Error reporting incident:', error.message);
    res.status(500).json({ error: 'Failed to process report' });
  }
};

exports.getIncidents = async (req, res) => {
  try {
    const { rows } = await db.query(`SELECT * FROM incidents WHERE status != 'resolved' ORDER BY priority_score DESC`);
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
};
