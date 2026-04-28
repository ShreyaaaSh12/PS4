const axios = require('axios');
const db = require('../db'); 

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

exports.reportIncident = async (req, res) => {
    try {
        const { text, lat, lng, image_base64, reporter_id } = req.body;

        if (!text || !lat || !lng) {
            return res.status(400).json({ success: false, message: 'Missing text, lat, or lng.' });
        }

        // 1. Call Python ML Service for Analysis
        let aiAnalysis = {};
        try {
            const mlResponse = await axios.post(`${ML_SERVICE_URL}/extract`, {
                text: text,
                image_base64: image_base64 || null 
            });
            aiAnalysis = mlResponse.data;
        } catch (error) {
            console.error('[Incident] ML extraction failed, using defaults.');
            aiAnalysis = {
                disaster_type: "Unknown", urgency_level: "High", 
                people_affected: 0, resources_needed: [], priority_score: 50
            };
        }

        // 2. CLUSTERING / DEDUPLICATION CHECK
        let isDuplicate = false;
        let masterIncidentId = null;

        try {
            const recentQuery = `SELECT * FROM incidents WHERE status = 'open' AND created_at >= NOW() - INTERVAL '1 day'`;
            const { rows: recentIncidents } = await db.query(recentQuery);

            if (recentIncidents.length > 0) {
                const clusterResponse = await axios.post(`${ML_SERVICE_URL}/api/v1/cluster`, {
                    new_incident: { text, lat, lng, ...aiAnalysis },
                    existing_incidents: recentIncidents
                });

                if (clusterResponse.data.is_duplicate) {
                    isDuplicate = true;
                    masterIncidentId = recentIncidents[clusterResponse.data.master_index].id;
                }
            }
        } catch (error) {
            console.error('[Incident] Clustering failed:', error.message);
        }

        // 3. DATABASE INSERTS
        let finalIncidentId = masterIncidentId;

        if (!isDuplicate) {
            const insertIncidentQuery = `
                INSERT INTO incidents (type, lat, lng, urgency_level, people_affected, resources_needed, priority_score, status)
                VALUES ($1, $2, $3, $4, $5, $6, $7, 'open')
                RETURNING id;
            `;
            const incidentValues = [
                aiAnalysis.disaster_type, lat, lng, 
                aiAnalysis.urgency_level, aiAnalysis.people_affected, 
                aiAnalysis.resources_needed, 
                aiAnalysis.priority_score
            ];
            
            const incidentResult = await db.query(insertIncidentQuery, incidentValues);
            finalIncidentId = incidentResult.rows[0].id;
        }

        const insertReportQuery = `
            INSERT INTO incident_reports (incident_id, reporter_id, raw_text, media_url, gemini_extracted_data)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id;
        `;
        const reportValues = [
            finalIncidentId, 
            reporter_id || null, 
            text, 
            image_base64 ? "base64_image_attached" : null, 
            aiAnalysis 
        ];

        await db.query(insertReportQuery, reportValues);

        // ==========================================
        // CRITICAL FIX: EMIT SOCKET EVENT 
        // This makes the marker pop up live on the map!
        // ==========================================
        if (req.io && !isDuplicate) {
            req.io.emit('new_incident', {
                id: finalIncidentId,
                type: aiAnalysis.disaster_type,
                lat: lat,
                lng: lng,
                urgency_level: aiAnalysis.urgency_level,
                priority_score: aiAnalysis.priority_score
            });
        }

        // 4. Return success
        return res.status(201).json({
            success: true,
            message: isDuplicate ? 'Report added to an existing emergency cluster.' : 'New emergency incident created.',
            data: {
                incident_id: finalIncidentId,
                is_duplicate: isDuplicate,
                analysis: aiAnalysis
            }
        });

    } catch (error) {
        console.error('[Incident] Controller Error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.getAllIncidents = async (req, res) => {
    try {
        const query = `
            SELECT i.*, COUNT(r.id) as report_count 
            FROM incidents i
            LEFT JOIN incident_reports r ON i.id = r.incident_id
            WHERE i.status = 'open'
            GROUP BY i.id
            ORDER BY i.priority_score DESC, i.created_at DESC
        `;
        const { rows: incidents } = await db.query(query);
        
        return res.status(200).json({
            success: true,
            count: incidents.length,
            data: incidents
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch incidents' });
    }
};