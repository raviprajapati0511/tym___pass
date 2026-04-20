const User = require('../models/User');
const Visit = require('../models/Visit');

// Get all patients assigned to a specific doctor
exports.getMyPatients = async (req, res) => {
  try {
    const patients = await User.find({ assignedDoctor: req.user._id, role: 'patient' });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get full medical history for a specific patient
exports.getPatientHistory = async (req, res) => {
  try {
    const visits = await Visit.find({ patientId: req.params.patientId })
                               .sort({ date: -1 }); // Newest first
    res.json(visits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};