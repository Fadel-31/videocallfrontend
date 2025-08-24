import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
const SOCKET_SERVER_URL = "https://videocallbackend-production-3e12.up.railway.app/";

  const handleRegister = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${SOCKET_SERVER_URL}api/auth/register`, { username, email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response.data.message);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form onSubmit={handleRegister} className="p-6 bg-white rounded shadow-md w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">Register</h1>
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full p-2 border rounded mb-2" required />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" className="w-full p-2 border rounded mb-2" required />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-2 border rounded mb-4" required />
        <button className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition">Register</button>
      </form>
    </div>
  );
};

export default Register;
