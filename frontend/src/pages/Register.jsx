import React, { useState } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'patient' });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', formData);
      alert("Registration Successful! Please Login.");
      navigate('/login');
    } catch (err) {
      alert("Registration failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <form onSubmit={handleRegister} className="bg-slate-900 p-10 rounded-3xl border border-slate-800 w-96">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Create Account</h2>
        <input type="text" placeholder="Full Name" className="w-full p-3 mb-4 bg-slate-950 border border-slate-800 rounded-xl text-white" onChange={(e) => setFormData({...formData, name: e.target.value})} />
        <input type="email" placeholder="Email" className="w-full p-3 mb-4 bg-slate-950 border border-slate-800 rounded-xl text-white" onChange={(e) => setFormData({...formData, email: e.target.value})} />
        <input type="password" placeholder="Password" className="w-full p-3 mb-4 bg-slate-950 border border-slate-800 rounded-xl text-white" onChange={(e) => setFormData({...formData, password: e.target.value})} />
        <select className="w-full p-3 mb-6 bg-slate-950 border border-slate-800 rounded-xl text-white" onChange={(e) => setFormData({...formData, role: e.target.value})}>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        <button className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl">Register</button>
      </form>
    </div>
  );
};

export default Register;