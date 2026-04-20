const { GoogleGenerativeAI } = require('@google/generative-ai');
const Visit = require('../models/Visit');
const User = require('../models/User');
const ragService = require('../utils/ragService');

// 1. Initialize Gemini (Synchronous)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.processAudio = async (req, res) => {
  try {
    // Check if file exists in memory
    if (!req.file) return res.status(400).json({ error: "No audio data received" });

    console.log("🎤 Audio buffer received. Initializing Gemini 3.1 Flash...");

    // 2. Setup the model
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash", // Use 1.5-flash or 2.0-flash-lite for stability
      generationConfig: { responseMimeType: "application/json" }
    });

    // 3. Prepare the audio part from Buffer (Memory Storage)
    const audioPart = {
      inlineData: {
        data: req.file.buffer.toString("base64"),
        mimeType: req.file.mimetype || "audio/webm"
      }
    };

    const prompt = `
      You are a medical AI. Analyze this audio transcript (English/Hindi/Marathi).
      Extract data into this JSON:
      {
        "transcript": "full text here",
        "Symptoms": [],
        "Duration": "",
        "Diagnosis": "",
        "Medications": [],
        "DoctorAssist": ["Suggestions"]
      }
    `;

    // 4. The AWAIT is correctly placed inside this async function
    const result = await model.generateContent([prompt, audioPart]);
    const aiData = JSON.parse(result.response.text());

    // 5. Logic to determine Patient and Doctor IDs
    const senderRole = req.user.role;
    const senderId = req.user._id;
    
    // If doctor records, patientId comes from body. If patient records, it's their own ID.
    const targetPatientId = senderRole === 'patient' ? senderId : req.body.patientId;
    const targetDoctorId = senderRole === 'doctor' ? senderId : req.user.assignedDoctor;

    const newVisit = await Visit.create({
      patientId: targetPatientId,
      doctorId: targetDoctorId,
      rawTranscript: aiData.transcript,
      structuredData: {
        Symptoms: aiData.Symptoms,
        Duration: aiData.Duration,
        Diagnosis: aiData.Diagnosis,
        Medications: aiData.Medications
      },
      doctorAssistFlags: aiData.DoctorAssist
    });

    console.log("✅ Visit saved to MongoDB for Patient:", targetPatientId);

    // 6. Generate RAG Embeddings in background
    if (ragService.generateAndSaveEmbedding) {
      ragService.generateAndSaveEmbedding(newVisit._id, aiData.transcript, aiData);
    }

    res.status(200).json(newVisit);

  } catch (error) {
    console.error("❌ Audio Controller Error:", error);
    res.status(500).json({ error: "Processing failed", details: error.message });
  }
};