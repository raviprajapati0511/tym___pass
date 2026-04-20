const mongoose = require('mongoose'); // <--- ADD THIS LINE

const visitSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  rawTranscript: String,
  structuredData: {
    Symptoms: [String],
    Duration: String,
    Diagnosis: String,
    Medications: [String]
  },
  doctorAssistFlags: [String],
  vectorEmbedding: [Number]
});

module.exports = mongoose.model('Visit', visitSchema);