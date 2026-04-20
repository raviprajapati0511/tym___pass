const express = require('express');
const router = express.Router();
const multer = require('multer');

const { registerUser, loginUser } = require('../controllers/authController');
const { getMyPatients, getPatientHistory } = require('../controllers/doctorController');
const audioController = require('../controllers/audioController');
const { handleDoctorQuery } = require('../utils/ragService');
const { protect, authorize } = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

// --- PUBLIC ROUTES ---
router.post('/auth/register', registerUser);
router.post('/auth/login', loginUser);

// --- PROTECTED DOCTOR ROUTES ---
router.get('/doctor/patients', protect, authorize('doctor'), getMyPatients);
router.get('/history/:patientId', protect, getPatientHistory); // Accessible by Doctor and the Patient themselves

// --- AI & AUDIO ROUTES ---
// Doctor records a session for a specific patient
router.post('/process-audio', protect, authorize('doctor', 'patient'), upload.single('audio'), audioController.processAudio);
// Doctor asks the RAG chatbot about history
router.post('/ask', protect, authorize('doctor'), handleDoctorQuery);

module.exports = router;