import React, { useState, useEffect } from 'react';
import { Bell, Send, CheckCheck, Megaphone } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function NotificationsPage() {
  const { user } = useAuth();
  const canBroadcast = user && (user.role === 'admin' || user.role === 'event_manager');
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('all');
  const [type, setType] = useState('announcement');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const load = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notifications', { title, message, targetRole, type });
      setTitle('');
      setMessage('');
      showToast('Announcement published!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send');
    }
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    load();
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications &amp; Announcements</h1>
          <p className="text-sm text-slate-500">
            Stay updated on UDAAN announcements, event schedules, and registration status.
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          <CheckCheck className="w-4 h-4 text-emerald-600" /> Mark all as read
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {canBroadcast && (
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-500" /> Broadcast Announcement
            </h3>
            <form onSubmit={handleBroadcast} className="space-y-3">
              <input
                required
                placeholder="Announcement Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Write your update..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  <option value="announcement">Announcement</option>
                  <option value="event">Event Update</option>
                  <option value="system">System Alert</option>
                </select>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  <option value="all">All Users</option>
                  <option value="participant">Participants</option>
                  <option value="volunteer">Volunteers</option>
                  <option value="event_manager">Event Managers</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Publish Notice
              </button>
            </form>
          </div>
        )}

        <div className={`${canBroadcast ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
          {notifications.length === 0 ? (
            <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
              No notifications yet.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`p-4 rounded-2xl border transition cursor-pointer ${
                  n.isRead
                    ? 'bg-white border-slate-200/80'
                    : 'bg-amber-50/60 border-amber-200 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        n.isRead ? 'bg-slate-100 text-slate-500' : 'bg-amber-500 text-white'
                      }`}
                    >
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900">{n.title}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold uppercase text-slate-600">
                          {n.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        {new Date(n.createdAt).toLocaleString()}
                        {n.createdBy?.name ? ` · By ${n.createdBy.name}` : ''}
                      </p>
                    </div>
                  </div>
                  {!n.isRead && (
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
