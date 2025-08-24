import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import axios from "axios";
import ChatBox from "../components/ChatBox";
import ParticipantList from "../components/ParticipantList";

const SOCKET_SERVER_URL = "https://videocallbackend-production-3e12.up.railway.app/";

const Room = () => {
  const [username, setUsername] = useState("");
  const { roomId } = useParams();
  const localVideoRef = useRef();
  const peersRef = useRef({});
  const socketRef = useRef();
  const [stream, setStream] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [participants, setParticipants] = useState([]);

  // Fetch username from backend
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const { data } = await axios.get(`${SOCKET_SERVER_URL}api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsername(data.username);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  // Initialize socket and WebRTC once username is available
  useEffect(() => {
    if (!username) return; // wait until username is loaded

    const socket = io(SOCKET_SERVER_URL);
    socketRef.current = socket;
    const peers = peersRef.current;
    let mounted = true;

    const init = async () => {
     let userStream = null;
try {
  userStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  if (!mounted) return;

  setStream(userStream);

  if (localVideoRef.current) {
    localVideoRef.current.srcObject = userStream;
    await localVideoRef.current.play(); // force playback
  }
} catch (err) {
  console.warn("No camera/microphone detected.", err);
}



      // Join room with fetched username
      socket.emit("join-room", { roomId, username });

      // Participants
      socket.on("all-users", (users) => setParticipants(users));
      socket.on("user-connected", (user) =>
        setParticipants((prev) => {
          if (!prev.find((u) => u.id === user.id)) return [...prev, user];
          return prev;
        })
      );
      socket.on("user-disconnected", (id) => setParticipants((prev) => prev.filter((u) => u.id !== id)));

      // Chat
      socket.on("receive-message", (msg) => setMessages((prev) => [...prev, msg]));

      // WebRTC signaling
      socket.on("offer", async (payload) => {
        if (!userStream) return;
        const peerConnection = createPeer(userStream, payload.caller, socket, true);
        peers[payload.caller] = peerConnection;
        await peerConnection.setRemoteDescription(payload.sdp);
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socket.emit("answer", { target: payload.caller, sdp: answer, caller: socket.id });
      });

      socket.on("answer", (payload) => peers[payload.caller]?.setRemoteDescription(payload.sdp));
      socket.on("ice-candidate", (payload) => peers[payload.id]?.addIceCandidate(payload.candidate));
    };

    init();

    return () => {
      mounted = false;
      socket.disconnect();
      Object.values(peers).forEach((peer) => peer.close());
    };
  }, [username, roomId]);

  // Create a peer connection
  const createPeer = (userStream, userId, socket, isOffer = false) => {
    const peerConnection = new RTCPeerConnection();
    userStream?.getTracks().forEach((track) => peerConnection.addTrack(track, userStream));

    peerConnection.onicecandidate = (event) => {
      if (event.candidate)
        socket.emit("ice-candidate", { target: userId, candidate: event.candidate, id: socket.id });
    };

    peerConnection.ontrack = (event) => {
      if (!document.getElementById(userId)) {
        const video = document.createElement("video");
        video.srcObject = event.streams[0];
        video.autoplay = true;
        video.playsInline = true;
        video.id = userId;
        video.className =
          "peer-video w-1/4 md:w-1/6 m-2 border border-gray-400 rounded shadow-lg";
        document.getElementById("peer-videos")?.appendChild(video);
      }
    };

    if (isOffer) {
      peerConnection
        .createOffer()
        .then((offer) => peerConnection.setLocalDescription(offer))
        .then(() => socket.emit("offer", { target: userId, sdp: peerConnection.localDescription, caller: socket.id }));
    }

    return peerConnection;
  };

  // Mute / unmute
  const toggleMute = () => {
    if (stream?.getAudioTracks()[0]) stream.getAudioTracks()[0].enabled = muted;
    setMuted(!muted);
  };

  // Turn camera on/off
  const toggleCamera = () => {
    if (stream?.getVideoTracks()[0]) stream.getVideoTracks()[0].enabled = cameraOff;
    setCameraOff(!cameraOff);
  };

  // Share screen
  const shareScreen = async () => {
    if (!stream) return;
    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = screenStream.getTracks()[0];
    Object.values(peersRef.current).forEach((peer) => {
      const sender = peer.getSenders().find((s) => s.track.kind === "video");
      sender.replaceTrack(screenTrack);
    });
    screenTrack.onended = () =>
      Object.values(peersRef.current).forEach((peer) => {
        const sender = peer.getSenders().find((s) => s.track.kind === "video");
        sender.replaceTrack(stream.getVideoTracks()[0]);
      });
  };

  // Send chat message
  const sendMessage = () => {
    if (!inputMessage.trim()) return;
    socketRef.current.emit("send-message", {
      roomId,
      message: inputMessage,
      username,
    });
    setInputMessage("");
  };

  return (
    <div className="p-4 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-2">Room: {roomId}</h1>

      <div className="flex flex-wrap justify-center mb-4">
        {stream?.getVideoTracks()?.length > 0 ? (
          <video
  ref={localVideoRef}
  autoPlay
  playsInline
  muted
  className="w-1/4 md:w-1/6 m-2 border-4 border-green-500 rounded shadow-lg"
/>

        ) : (
          <div className="w-1/4 md:w-1/6 m-2 border border-gray-400 rounded shadow-lg flex items-center justify-center bg-gray-200">
            No Camera
          </div>
        )}
        <div id="peer-videos" className="flex flex-wrap justify-center"></div>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={toggleMute}
          className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800 transition"
        >
          {muted ? "Unmute" : "Mute"}
        </button>
        <button
          onClick={toggleCamera}
          className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800 transition"
        >
          {cameraOff ? "Camera On" : "Camera Off"}
        </button>
        <button
          onClick={shareScreen}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Share Screen
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 w-full justify-center">
        <ParticipantList participants={participants} />
        <ChatBox
          messages={messages}
          sendMessage={sendMessage}
          inputMessage={inputMessage}
          setInputMessage={setInputMessage}
        />
      </div>
    </div>
  );
};

export default Room;
