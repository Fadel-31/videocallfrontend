import React, { useState } from "react";

const ChatBox = ({ messages, sendMessage, inputMessage, setInputMessage }) => {
  return (
    <div className="w-full max-w-md flex flex-col">
      <div className="border p-2 h-48 overflow-y-auto mb-2 bg-white rounded">
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.username}:</strong> {msg.message}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={inputMessage}
          onChange={e => setInputMessage(e.target.value)}
          className="flex-1 p-2 border rounded"
          placeholder="Type a message"
        />
        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
