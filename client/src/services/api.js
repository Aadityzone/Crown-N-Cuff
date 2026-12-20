import axios from 'axios';

const api = axios.create({
  baseURL: '', // Vite proxy maps /api to http://localhost:5000
  withCredentials: true, // Send httpOnly auth cookie automatically
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
