import { useEffect, useRef, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import api    from "../../services/api.js";
import socket from "../../services/socket.js";

const TYPE_ICON = { order: "🛒", message: "💬", system: "📢" };

export default function NotificationBell() {
  const { user }  = useSelector((s) => s.auth);
  const navigate  = useNavigate();
  const [open,    setOpen]    = useState(false);
  const [notifs,  setNotifs]  = useState([]);
  const [unread,  setUnread]  = useState(0);
  const dropRef = useRef(null);

  const fetchNotifs = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get("/notifications");
      setNotifs(res.data.notifications || []);
      setUnread(res.data.unread || 0);
    } catch {}
  }, [user]);

  // Load on mount and connect socket
  useEffect(() => {
    if (!user) return;
    fetchNotifs();

    // Connect and identify
    socket.connect();
    socket.emit("user:online", user._id);

    socket.on("notification:new", () => {
      setUnread((n) => n + 1);
      fetchNotifs();
    });

    socket.on("order:incoming", () => {
      setUnread((n) => n + 1);
      fetchNotifs();
    });

    return () => {
      socket.off("notification:new");
      socket.off("order:incoming");
    };
  }, [user, fetchNotifs]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleMarkAllRead = async () => {
    await api.put("/notifications/read-all");
    setUnread(0);
    setNotifs((n) => n.map((x) => ({ ...x, read: true })));
  };

  const handleClick = async (notif) => {
    if (!notif.read) {
      await api.put(`/notifications/${notif._id}/read`);
      setUnread((n) => Math.max(0, n - 1));
      setNotifs((prev) => prev.map((x) => x._id === notif._id ? { ...x, read: true } : x));
    }
    setOpen(false);
    if (notif.link) navigate(notif.link);
  };

  const timeAgo = (date) => {
    const diff = (Date.now() - new Date(date)) / 1000;
    if (diff < 60)    return "just now";
    if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropRef}>
      <button onClick={() => { setOpen((v) => !v); fetchNotifs(); }}
        className="relative hover:opacity-80 transition-opacity">
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -top-2 -right-2 bg-white text-[#ee4d2d] text-xs font-bold
            w-4 h-4 rounded-full flex items-center justify-center leading-none">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-9 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="font-semibold text-sm text-gray-800">Notifications</span>
            {unread > 0 && (
              <button onClick={handleMarkAllRead}
                className="text-xs text-[#ee4d2d] hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={28} className="mx-auto text-gray-200 mb-2" />
                <p className="text-xs text-gray-400">No notifications yet</p>
              </div>
            ) : (
              notifs.map((n) => (
                <button key={n._id} onClick={() => handleClick(n)}
                  className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors
                    text-left border-b border-gray-50 last:border-0
                    ${!n.read ? "bg-orange-50/60" : ""}`}>
                  <span className="text-lg shrink-0 mt-0.5">{TYPE_ICON[n.type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${!n.read ? "font-medium text-gray-800" : "text-gray-600"}`}>
                      {n.title}
                    </p>
                    {n.body && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate">{n.body}</p>
                    )}
                    <p className="text-xs text-gray-300 mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-[#ee4d2d] shrink-0 mt-2" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}