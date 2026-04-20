import axios from 'axios';

const API = axios.create({ 
  baseURL: 'http://localhost:8080/api' 
});

API.interceptors.request.use((config) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  
  if (userInfo && userInfo.token) {
    // Force the token into the header
    config.headers.Authorization = `Bearer ${userInfo.token}`;
    console.log("🚀 Interceptor attached token to request:", config.url);
  } else {
    console.warn("⚠️ Interceptor found NO token in localStorage!");
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;