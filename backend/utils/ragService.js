const { GoogleGenerativeAI } = require("@google/generative-ai");
const Visit = require('../models/Visit');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.handleDoctorQuery = async (req, res) => {
  const { query, patientId } = req.body;

  try {
    // 1. Fetch ALL past visits for this patient (Longitudinal Tracking)
    const history = await Visit.find({ patientId }).sort({ date: -1 });
    
    // 2. Format history for context
    const context = history.map(v => (
      `Date: ${v.date.toDateString()}\n` +
      `Symptoms: ${v.structuredData.Symptoms.join(', ')}\n` +
      `Meds: ${v.structuredData.Medications.join(', ')}\n` +
      `Diagnosis: ${v.structuredData.Diagnosis}`
    )).join("\n---\n");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a Medical Assistant AI. Below is the longitudinal medical history for a patient.
      Answer the doctor's query concisely using ONLY this history.
      
      PATIENT HISTORY:
      ${context}

      DOCTOR'S QUESTION: ${query}
      
      If the answer is not in the history, say "No historical record of this found."
    `;

    const result = await model.generateContent(prompt);
    res.json({ answer: result.response.text() });

  } catch (error) {
    res.status(500).json({ error: "AI Assistant failed to retrieve data." });
  }
};