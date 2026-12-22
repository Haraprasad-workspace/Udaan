import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  MapPin,
  Users,
  Plus,
  Edit3,
  Trash2,
  Sparkles,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import EventFormModal from '../components/EventFormModal';
import RegisterModal from '../components/RegisterModal';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';

const CATEGORIES = ['All', 'Hackathon', 'Technical', 'Cultural', 'Workshop', 'Management', 'Sports'];

export default function EventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [myRegIds, setMyRegIds] = useState(new Set());

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [registerEvent, setRegisterEvent] = useState(null);
  const [detailEvent, setDetailEvent] = useState(null);
  const [toast, setToast] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events', { params: { category, search } });
      setEvents(res.data.events || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRegistrations = async () => {
    if (!user) return;
    try {
      const res = await api.get('/registrations/my');
      const ids = new Set(
        (res.data.registrations || [])
          .filter((r) => r.status !== 'cancelled')
          .map((r) => r.event?._id)
      );
      setMyRegIds(ids);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [category, search]);

  useEffect(() => {
    fetchMyRegistrations();
  }, [user]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event and all its registrations?')) return;
    try {
      await api.delete(`/events/${id}`);
      showToast('Event deleted');
      fetchEvents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed');
    }
  };

  const canManage = user && (user.role === 'admin' || user.role === 'event_manager');

  return (
    <div className="space-y-6">
      <Toast message={toast} />

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 p-6 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> UDAAN 2026 Official Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Discover &amp; Compete at UDAAN
            </h1>
            <p className="text-slate-300 text-sm sm:text-base">
              Explore hackathons, coding sprints, cultural showcases, and startup pitches.
              Register solo or with your squad and get instant QR entry passes.
            </p>
          </div>
          {canManage && (
            <button
              onClick={() => {
                setEditingEvent(null);
                setFormOpen(true);
              }}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Event
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                category === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or venues..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Event Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching events"
          description="Try clearing your search query or switching to a different category."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const pct = Math.min(100, Math.round(((ev.registeredCount || 0) / ev.maxParticipants) * 100));
            const isRegistered = myRegIds.has(ev._id);
            const isFull = (ev.registeredCount || 0) >= ev.maxParticipants;

            return (
              <div
                key={ev._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden"
              >
                <div className="p-5 flex-1 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-bold">
                      {ev.category}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>

                  <div>
                    <h3
                      onClick={() => setDetailEvent(ev)}
                      className="text-lg font-bold text-slate-900 hover:text-amber-600 cursor-pointer line-clamp-1"
                    >
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.description}</p>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(ev.date).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span className="capitalize">
                        {ev.registrationType === 'both'
                          ? `Individual or Team (${ev.minTeamSize}-${ev.maxTeamSize})`
                          : ev.registrationType === 'team'
                          ? `Team (${ev.minTeamSize}-${ev.maxTeamSize} members)`
                          : 'Individual'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-medium text-slate-500">
                      <span>Seats Filled</span>
                      <span>
                        {ev.registeredCount || 0} / {ev.maxParticipants}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setDetailEvent(ev)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Rules &amp; Schedule
                  </button>

                  <div className="flex items-center gap-1.5">
                    {canManage &&
                      (user.role === 'admin' ||
                        String(ev.manager?._id || ev.manager) === String(user.id)) && (
                        <>
                          <button
                            onClick={() => {
                              setEditingEvent(ev);
                              setFormOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70"
                            title="Edit Event"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(ev._id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100"
                            title="Delete Event"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}

                    {isRegistered ? (
                      <button
                        onClick={() => navigate('/my-registrations')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Registered
                      </button>
                    ) : (
                      <button
                        disabled={isFull || ev.status === 'cancelled' || ev.status === 'completed'}
                        onClick={() => {
                          if (!user) {
                            navigate('/login');
                            return;
                          }
                          setRegisterEvent(ev);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        {isFull ? 'Full' : 'Register'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Details Modal */}
      {detailEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-amber-600">{detailEvent.category}</span>
                <h3 className="text-xl font-bold text-slate-900">{detailEvent.title}</h3>
              </div>
              <button
                onClick={() => setDetailEvent(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <p className="text-slate-600 leading-relaxed">{detailEvent.description}</p>

              {detailEvent.rules?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Rules &amp; Guidelines</h4>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600">
                    {detailEvent.rules.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {detailEvent.schedule?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Schedule</h4>
                  <div className="space-y-2">
                    {detailEvent.schedule.map((s, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">{s.title}</p>
                          <p className="text-xs text-slate-500">{s.venue}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                          <Clock className="w-3.5 h-3.5" /> {s.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detailEvent.rounds?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Event Rounds</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {detailEvent.rounds.map((r, i) => (
                      <div key={i} className="p-3 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900 text-xs">{r.name}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold uppercase">
                            {r.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{r.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <EventFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialEvent={editingEvent}
        onSaved={() => {
          fetchEvents();
          showToast(editingEvent ? 'Event updated' : 'Event created');
        }}
      />

      <RegisterModal
        isOpen={Boolean(registerEvent)}
        onClose={() => setRegisterEvent(null)}
        event={registerEvent}
        onRegistered={() => {
          fetchEvents();
          fetchMyRegistrations();
          showToast('Registered! View your QR Pass in My Passes & Teams.');
        }}
      />
    </div>
  );
}
