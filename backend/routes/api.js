const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const volunteerController = require('../controllers/volunteerController');

// Incident routes
router.post('/incidents/report', incidentController.reportIncident);
router.get('/incidents', incidentController.getIncidents);

// Volunteer routes
router.get('/volunteers', volunteerController.getVolunteers);
router.post('/volunteers/assign', volunteerController.assignTask);

module.exports = router;
