import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import API from '../api/axios';


// Ensure you are importing our custom API

const sendAudioToBackend = async (blob) => {
  // 1. Get the token manually from localStorage
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const token = userInfo?.token;

  if (!token) {
    console.error("❌ Cannot record: No user token found. Please re-login.");
    return;
  }

  const formData = new FormData();
  formData.append('audio', blob, 'session.webm');
  formData.append('patientId', selectedPatientId); 

  try {
    console.log("🎤 Sending audio with Manual Token...");
    
    const response = await API.post('/process-audio', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token}` // 👈 MANUALLY ADDED HEADER
      }
    });

    console.log("✅ AI Processed Successfully:", response.data);
    onProcessingComplete(response.data);
  } catch (error) {
    console.error("❌ Failed to process audio:", error.response?.data || error.message);
    alert("Failed to connect to AI servers. Check console.");
  }
};

const AmbientListener = ({ onProcessingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);

  const startRecording = async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        await sendAudioToBackend(audioBlob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Microphone access denied:", error);
      alert("Please allow microphone permissions in your browser.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop(); // This triggers the onstop event above
      setIsRecording(false);
      setIsProcessing(true); // Show loading state while AI thinks
    }
  };

  const sendAudioToBackend = async (blob) => {
    const formData = new FormData();
    formData.append('audio', blob, 'session.webm');

    try {
const response = await fetch('http://localhost:8080/api/process-audio', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error("Server error");
      
      const data = await response.json();
      onProcessingComplete(data); // Send live data up to the Dashboard
    } catch (error) {
      console.error("Failed to process audio:", error);
      alert("Failed to connect to AI server. Check backend terminal.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden">
      {isRecording && (
        <motion.div 
          animate={{ scale: [1, 2, 2.5], opacity: [0.5, 0.2, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute w-32 h-32 bg-red-500/30 rounded-full"
        />
      )}

      <button 
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className={`relative z-10 flex items-center gap-3 px-8 py-4 rounded-full text-white font-bold transition-all shadow-lg ${
          isRecording ? 'bg-red-600 hover:bg-red-700' : 
          isProcessing ? 'bg-slate-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {isProcessing ? <Loader2 className="animate-spin" size={20} /> : 
         isRecording ? <Square fill="currentColor" size={20} /> : <Mic size={20} />}
        
        {isProcessing ? 'AI Processing Data...' : 
         isRecording ? 'Listening to Patient...' : 'Start Session'}
      </button>
      
      {isRecording && <p className="mt-4 text-sm text-red-400 animate-pulse">Capturing Audio...</p>}
    </div>
  );
};

export default AmbientListener;