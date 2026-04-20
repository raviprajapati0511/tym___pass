import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import AmbientListener from '../components/AmbientListener';
import { Shield, Pill, Clock, Mic } from 'lucide-react';

const PatientPortal = () => {
  const [history, setHistory] = useState([]);
  const user = JSON.parse(localStorage.getItem('userInfo'));

  const fetchHistory = () => {
    API.get(`/history/${user._id}`).then(res => setHistory(res.data));
  };

  useEffect(() => {
    fetchHistory();
  }, [user._id]);

  const handlePatientRecording = (data) => {
    // When Gemini finishes, refresh the timeline to show the new entry
    fetchHistory();
    alert("Symptoms recorded! Your doctor can now see this in your profile.");
  };

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
      <header className="max-w-5xl mx-auto flex justify-between items-center mb-12">
        <h1 className="text-4xl font-black italic text-blue-500 tracking-tighter">AURA.PATIENT</h1>
        <div className="flex items-center gap-4">
          <span className="text-slate-500 text-sm">Patient ID: {user._id.slice(-6)}</span>
          <div className="bg-emerald-900/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-800 text-xs font-bold uppercase tracking-widest">
            Identity Verified
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column: Recording Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Mic className="text-blue-500"/> Record Symptoms</h2>
            <p className="text-slate-400 text-sm mb-6">Describe how you are feeling in English, Hindi, or Marathi. Our AI will summarize it for your doctor.</p>
            
            {/* The recording component linked to this specific patient */}
            <AmbientListener 
              selectedPatientId={user._id} 
              onProcessingComplete={handlePatientRecording} 
            />
          </div>
        </div>

        {/* Right Column: History & Prescriptions */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2"><Clock className="text-blue-500"/> Medical History & Prescriptions</h2>
          
          {history.length > 0 ? history.map(v => (
            <div key={v._id} className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-md hover:border-slate-700 transition-all">
              <div className="flex justify-between items-center mb-6">
                <span className="text-slate-500 text-sm font-medium">{new Date(v.date).toDateString()}</span>
                {v.structuredData.Medications.length > 0 && (
                  <span className="bg-emerald-900/30 text-emerald-400 text-[10px] font-black px-2 py-1 rounded border border-emerald-800 uppercase">Contains Prescription</span>
                )}
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-blue-400 text-xs font-bold uppercase mb-2">AI Summary / Diagnosis</h3>
                  <p className="text-2xl font-light leading-snug">{v.structuredData.Diagnosis || "Symptom Logging"}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {v.structuredData.Symptoms.map((s, i) => (
                      <span key={i} className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">#{s}</span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                  <h3 className="text-emerald-500 text-xs font-bold uppercase mb-2 flex items-center gap-2"><Pill size={14}/> Prescribed Meds</h3>
                  <p className="text-slate-300 italic">
                    {v.structuredData.Medications.length > 0 ? v.structuredData.Medications.join(", ") : "Waiting for Doctor's input..."}
                  </p>
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-3xl text-slate-600">
              No sessions found. Use the recorder on the left to start.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientPortal;