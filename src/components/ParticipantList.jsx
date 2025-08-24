import React from "react";

const ParticipantList = ({ participants }) => {
  return (
    <div className="w-full max-w-xs border p-2 rounded bg-gray-100">
      <h2 className="font-bold mb-2 text-center">Participants</h2>
      <ul>
        {participants.map(p => (
          <li
            key={p.id}
            className="p-1 bg-white rounded mb-1 shadow hover:bg-gray-200 transition flex justify-between items-center"
          >
            {p.username}
            {p.muted && <span className="text-red-500">🔇</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ParticipantList;
