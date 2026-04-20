import React, { useState } from 'react';
import API from '../api/axios'; // Use our custom API instance
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log("Attempting login for:", email); // Debug log

    try {
      const { data } = await API.post('/auth/login', { email, password });
      console.log("Login Success:", data);
      
      localStorage.setItem('userInfo', JSON.stringify(data));
      
      // Force a quick page refresh or direct navigate
      if (data.role === 'doctor') {
        window.location.href = '/doctor-dashboard';
      } else {
        window.location.href = '/patient-portal';
      }
    } catch (err) {
      console.error("Login Error Details:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Login Failed: Check credentials or Server Status");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <form onSubmit={handleLogin} className="bg-slate-900 p-10 rounded-3xl border border-slate-800 w-96 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">Aura Med-Assist</h2>
        <input 
          type="email" placeholder="Email" 
          className="w-full p-3 mb-4 bg-slate-950 border border-slate-800 rounded-xl text-white"
          onChange={(e) => setEmail(e.target.value)} 
        />
        <input 
          type="password" placeholder="Password" 
          className="w-full p-3 mb-6 bg-slate-950 border border-slate-800 rounded-xl text-white"
          onChange={(e) => setPassword(e.target.value)} 
        />
        <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">
          Enter System
        </button>
      </form>
    </div>
  );
};

export default Login;