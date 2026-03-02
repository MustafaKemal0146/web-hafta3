import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const res = await api.get("/notifications");
    setNotifications(res.data.notifications || []);
    setUnreadCount(Number(res.data.unreadCount) || 0);
  }, [user]);

  const markAsRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    await fetchNotifications();
  };

  const markAllAsRead = async () => {
    await api.put("/notifications/read-all");
    await fetchNotifications();
  };

  useEffect(() => {
    fetchNotifications().catch(() => null);
  }, [fetchNotifications]);

  const value = {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  };

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications NotificationsProvider icinde kullanilmali");
  }
  return context;
}
