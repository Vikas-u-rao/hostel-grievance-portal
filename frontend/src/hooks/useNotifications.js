import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const MAX_NOTIFICATIONS = 20;

export default function useNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread] = useState(0);
    const socketRef = useRef(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket']
        });
        socketRef.current = socket;

        const addNotification = (data) => {
            setNotifications(prev => {
                const entry = { id: Date.now(), message: data.message, complaintId: data.complaintId, timestamp: new Date() };
                return [entry, ...prev].slice(0, MAX_NOTIFICATIONS);
            });
            setUnread(prev => prev + 1);
        };

        socket.on('complaint:statusChanged', addNotification);
        socket.on('complaint:newComment', addNotification);
        socket.on('complaint:new', addNotification);

        return () => {
            socket.disconnect();
        };
    }, []);

    const markAllRead = () => setUnread(0);
    const clearAll = () => { setNotifications([]); setUnread(0); };

    return { notifications, unread, markAllRead, clearAll };
}
