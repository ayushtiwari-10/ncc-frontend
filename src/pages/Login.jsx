import React, { useState } from 'react';
import axios from 'axios';
import '../styles/login.css';

// Hardcoded API URL for testing deployed backend
const API = 'https://ncc-backend-m5km.onrender.com';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
      try {
      const res = await axios.post(`${API}/api/auth/login`, { username, password });
      localStorage.setItem('token', res.data.token);
      window.location.href = '/';
    } catch (e) {
      alert('Login failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Admin Login</h2>
        <form onSubmit={submit}>
          <input
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
