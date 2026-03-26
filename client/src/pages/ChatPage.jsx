import { useEffect, useRef, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { Send, MessageCircle } from "lucide-react";
import api    from "../services/api.js";
import socket from "../services/socket.js";
import Spinner from "../components/common/Spinner.jsx";

function Avatar({ name }) {
  return (
    <div className="w-9 h-9 rounded-full bg-[#ee4d2d] text-white flex items-center justify-center text-sm font-bold shrink-0">
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function ChatPage() {
  const { userId }   = useParams();
  const navigate     = useNavigate();
  const { user: me } = useSelector((s) => s.auth);

  const [conversations, setConversations] = useState([]);
  const [messages,      setMessages]      = useState([]);
  const [otherUser,     setOtherUser]     = useState(null);
  const [text,          setText]          = useState("");
  const [loading,       setLoading]       = useState(true);
  const [typing,        setTyping]        = useState(false);
  const bottomRef    = useRef(null);
  const typingRef    = useRef(null);

  // Load conversations sidebar
  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get("/messages/conversations");
      setConversations(res.data.conversations || []);
    } catch {}
  }, []);

  // Load messages for selected chat
  const loadMessages = useCallback(async (uid) => {
    setLoading(true);
    try {
      const [msgRes, userRes] = await Promise.all([
        api.get(`/messages/${uid}`),
        api.get(`/users/${uid}/info`),
      ]);
      setMessages(msgRes.data.messages || []);
      setOtherUser(userRes.data.user);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => {
    loadConversations();
    if (userId) loadMessages(userId);
    else setLoading(false);
  }, [userId, loadConversations, loadMessages]);

  // Socket setup
  useEffect(() => {
    if (!me) return;

    socket.connect();
    socket.emit("user:online", me._id);

    socket.on("message:receive", (msg) => {
      // Only add if it's from the currently open chat
      const senderId = msg.sender?._id || msg.sender;
      if (String(senderId) === String(userId)) {
        setMessages((prev) => [...prev, msg]);
      }
      loadConversations();
    });

    socket.on("typing:show", () => setTyping(true));
    socket.on("typing:hide", () => setTyping(false));

    return () => {
      socket.off("message:receive");
      socket.off("typing:show");
      socket.off("typing:hide");
    };
  }, [me, userId, loadConversations]);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !userId) return;

    const msg = {
      _id:       Date.now().toString(),
      sender:    me._id,
      receiver:  userId,
      text:      text.trim(),
      createdAt: new Date().toISOString(),
    };

    // Optimistic update
    setMessages((prev) => [...prev, msg]);
    const sent = text.trim();
    setText("");

    // Emit via socket
    socket.emit("message:send", {
      toUserId: userId,
      fromUser: { name: me.name },
      message:  msg,
    });

    // Persist to DB
    try { await api.post(`/messages/${userId}`, { text: sent }); }
    catch {}
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    socket.emit("typing:start", { toUserId: userId, fromName: me.name });
    clearTimeout(typingRef.current);
    typingRef.current = setTimeout(() => {
      socket.emit("typing:stop", { toUserId: userId });
    }, 1000);
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex gap-4" style={{ height: "calc(100vh - 120px)" }}>

      {/* ── Conversations sidebar ── */}
      <div className="w-64 shrink-0 bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <MessageCircle size={16} className="text-[#ee4d2d]" />
          <span className="font-semibold text-sm">Messages</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
              <MessageCircle size={28} className="text-gray-200 mb-2" />
              <p className="text-xs text-gray-400">No conversations yet</p>
              <p className="text-xs text-gray-300 mt-1">Go to a product and click "Chat with Seller"</p>
            </div>
          ) : (
            conversations.map(({ user: other, lastMessage, unread }) => (
              <button key={other._id} onClick={() => navigate(`/chat/${other._id}`)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left
                  ${userId === other._id ? "bg-orange-50 border-r-2 border-[#ee4d2d]" : ""}`}>
                <Avatar name={other.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-sm font-medium truncate">{other.name}</p>
                    {unread > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#ee4d2d] text-white text-xs flex items-center justify-center shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 truncate">{lastMessage?.text}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Chat window ── */}
      <div className="flex-1 bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden">
        {!userId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageCircle size={48} className="text-gray-200 mb-4" />
            <p className="text-gray-500 text-sm font-medium">Select a conversation</p>
            <p className="text-gray-300 text-xs mt-1">or start one from any product page</p>
          </div>
        ) : loading ? <Spinner /> : (
          <>
            {/* Header */}
            <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
              <Avatar name={otherUser?.name} />
              <div>
                <p className="font-medium text-sm">{otherUser?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{otherUser?.role}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.length === 0 && (
                <p className="text-center text-xs text-gray-300 py-8">
                  No messages yet — say hi! 👋
                </p>
              )}
              {messages.map((msg) => {
                const senderId = msg.sender?._id || msg.sender;
                const isMine   = String(senderId) === String(me._id);
                return (
                  <div key={msg._id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[72%] px-4 py-2.5 rounded-2xl text-sm
                      ${isMine
                        ? "bg-[#ee4d2d] text-white rounded-br-none"
                        : "bg-gray-100 text-gray-800 rounded-bl-none"}`}>
                      <p className="leading-relaxed break-words">{msg.text}</p>
                      <p className={`text-xs mt-1 ${isMine ? "text-white/70" : "text-gray-400"}`}>
                        {formatTime(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-none">
                    <div className="flex gap-1 items-center">
                      {[0,1,2].map((i) => (
                        <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend}
              className="px-4 py-3 border-t border-gray-100 flex items-center gap-2">
              <input value={text} onChange={handleTyping}
                placeholder={`Message ${otherUser?.name || ""}...`}
                className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none
                  focus:ring-2 focus:ring-[#ee4d2d]/30 transition" />
              <button type="submit" disabled={!text.trim()}
                className="w-9 h-9 rounded-full bg-[#ee4d2d] hover:bg-[#d4441f] text-white
                  flex items-center justify-center transition-colors disabled:opacity-40">
                <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}