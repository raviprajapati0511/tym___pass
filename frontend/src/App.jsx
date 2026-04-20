import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientPortal from './pages/PatientPortal';
import Register from './pages/Register';

function App() {
  const user = JSON.parse(localStorage.getItem('userInfo'));

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/doctor-dashboard" 
          element={user?.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/login" />} 
        />
        
        <Route 
          path="/patient-portal" 
          element={user?.role === 'patient' ? <PatientPortal /> : <Navigate to="/login" />} 
        />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;