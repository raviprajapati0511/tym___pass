import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { User, Calendar, MessageSquare, Send, Sparkles, Activity, X } from 'lucide-react';
import AmbientListener from '../components/AmbientListener';

// This function in your DoctorDashboard will now pull the patient's self-recorded data too!
const viewHistory = (patient) => {
  setSelectedPatient(patient);
  API.get(`/history/${patient._id}`)
    .then(res => setHistory(res.data))
    .catch(err => console.error(err));
};

const DoctorDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [sessionData, setSessionData] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    API.get('/doctor/patients')
      .then(res => setPatients(res.data))
      .catch(err => console.error("Fetch Error:", err));
  }, []);

  const selectPatient = (p) => {
    setSelectedPatient(p);
    setChatResponse('');
    API.get(`/history/${p._id}`).then(res => setHistory(res.data));
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!query) return;
    setIsTyping(true);
    try {
      const { data } = await API.post('/ask', { query, patientId: selectedPatient._id });
      setChatResponse(data.answer);
    } catch (err) {
      setChatResponse("AI error. Check connection.");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      {/* 1. Sidebar: Patient List */}
      <div className="w-1/4 border-r border-slate-800 bg-slate-900/30 p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-400"><User /> Patients</h2>
        {patients.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No patients assigned yet.</p>
        ) : (
          patients.map(p => (
            <div key={p._id} onClick={() => selectPatient(p)} className={`p-4 mb-3 rounded-xl border cursor-pointer transition-all ${selectedPatient?._id === p._id ? 'bg-blue-600 border-blue-400' : 'bg-slate-900 border-slate-800 hover:border-slate-600'}`}>
              <p className="font-bold">{p.name}</p>
              <p className="text-xs opacity-60">{p.email}</p>
            </div>
          ))
        )}
      </div>

      {/* 2. Main Content */}
      <div className="flex-1 p-8 overflow-y-auto relative">
        {selectedPatient ? (
          <>
            <div className="flex justify-between items-start mb-8">
              <div>
                <h1 className="text-4xl font-bold text-white">{selectedPatient.name}</h1>
                <p className="text-slate-400">Clinical History & Active Session</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setChatOpen(true)} className="bg-slate-800 p-3 rounded-full hover:bg-slate-700 text-blue-400 border border-slate-700">
                  <MessageSquare size={24} />
                </button>
                <AmbientListener onProcessingComplete={(data) => setHistory([data, ...history])} />
              </div>
            </div>

            <div className="space-y-6">
              {history.map(visit => (
                <div key={visit._id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
                  <div className="flex justify-between border-b border-slate-800 pb-3 mb-4">
                    <span className="text-blue-400 font-medium flex items-center gap-2"><Calendar size={16}/> {new Date(visit.date).toLocaleDateString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Symptoms</h4>
                      <p className="text-slate-200">{visit.structuredData.Symptoms.join(", ")}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Meds</h4>
                      <p className="text-emerald-400">{visit.structuredData.Medications.join(", ")}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-20"><Activity size={80} /><p className="mt-4">Select a patient card to load records.</p></div>
        )}

        {/* 3. AI Chatbot Drawer (RAG) */}
        {chatOpen && (
          <div className="absolute top-0 right-0 w-96 h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col p-6 animate-slide-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-blue-400"><Sparkles size={18}/> AI Assistant</h3>
              <button onClick={() => setChatOpen(false)}><X size={20}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-4 text-sm leading-relaxed text-slate-300">
              {chatResponse ? (
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">{chatResponse}</div>
              ) : (
                <p className="text-slate-500 italic">Ask me about {selectedPatient?.name}'s medical history...</p>
              )}
            </div>

            <form onSubmit={handleChat} className="relative">
              <input 
                value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search history..." 
                className="w-full bg-slate-950 border border-slate-800 p-3 pr-12 rounded-xl text-white outline-none focus:border-blue-500"
              />
              <button disabled={isTyping} className="absolute right-2 top-2 p-1.5 bg-blue-600 rounded-lg text-white">
                <Send size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;