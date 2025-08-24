import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

const Dashboard = () => {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const joinRoom = () => {
    if (!roomId || !username) return alert("Enter room ID and username");
    navigate(`/room/${roomId}?username=${encodeURIComponent(username)}`);
  };

  const createRoom = () => {
    const newRoomId = uuidv4();
    if (!username) return alert("Enter a username");
    navigate(`/room/${newRoomId}?username=${encodeURIComponent(username)}`);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <input
        type="text"
        placeholder="Enter Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
        className="p-2 border border-gray-300 rounded mb-2"
      />

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Enter Room ID"
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
          className="p-2 border border-gray-300 rounded"
        />
        <button
          onClick={joinRoom}
          className="bg-green-500 text-white p-2 rounded hover:bg-green-600 transition"
        >
          Join Room
        </button>
      </div>

      <button
        onClick={createRoom}
        className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition"
      >
        Create New Room
      </button>
    </div>
  );
};

export default Dashboard;
