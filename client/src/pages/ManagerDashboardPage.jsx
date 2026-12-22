import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Users, Layers, HandHelping } from 'lucide-react';
import api from '../api/client';

export default function ManagerDashboardPage() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [allVolunteers, setAllVolunteers] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadEvents = async () => {
    const [evRes, staffRes] = await Promise.all([
      api.get('/events', { params: { scope: 'managed' } }),
      api.get('/events/staff/users'),
    ]);
    const list = evRes.data.events || [];
    setEvents(list);
    setAllVolunteers(staffRes.data.volunteers || []);
    if (list.length > 0 && !selectedEvent) {
      selectEvent(list[0]);
    } else if (selectedEvent) {
      const updated = list.find((e) => e._id === selectedEvent._id);
      if (updated) selectEvent(updated);
    }
  };

  const selectEvent = async (ev) => {
    setSelectedEvent(ev);
    setRounds(ev.rounds || []);
    setVolunteers(
      (ev.volunteers || []).map((v) => ({
        user: v.user?._id || v.user,
        responsibility: v.responsibility,
      }))
    );
    try {
      const res = await api.get(`/registrations/event/${ev._id}`);
      setRegistrations(res.data.registrations || []);
    } catch {
      setRegistrations([]);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const saveRounds = async () => {
    try {
      await api.put(`/events/${selectedEvent._id}/rounds`, { rounds });
      showToast('Event rounds saved & participants notified');
      loadEvents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save rounds');
    }
  };

  const saveVolunteers = async () => {
    try {
      const clean = volunteers.filter((v) => v.user && v.responsibility);
      await api.put(`/events/${selectedEvent._id}/volunteers`, { volunteers: clean });
      showToast('Volunteers assigned & notified');
      loadEvents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to assign volunteers');
    }
  };

  const updateParticipantRound = async (regId, currentRound) => {
    try {
      await api.put(`/registrations/${regId}/round`, { currentRound });
      showToast('Participant round updated');
      selectEvent(selectedEvent);
    } catch {
      showToast('Update failed');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Event Manager Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage your assigned UDAAN events, participant rounds, and volunteer assignments.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-500">
          No events are currently assigned to you.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Event selector */}
          <div className="lg:col-span-4 space-y-2.5">
            {events.map((ev) => (
              <button
                key={ev._id}
                onClick={() => selectEvent(ev)}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                  selectedEvent?._id === ev._id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                    : 'bg-white border-slate-200 hover:border-amber-300'
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  {ev.category}
                </span>
                <h3 className="font-bold text-base mt-0.5">{ev.title}</h3>
                <p
                  className={`text-xs mt-1 ${
                    selectedEvent?._id === ev._id ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {ev.registeredCount || 0} / {ev.maxParticipants} registered · {ev.checkedInCount || 0} checked in
                </p>
              </button>
            ))}
          </div>

          {/* Selected event management */}
          {selectedEvent && (
            <div className="lg:col-span-8 space-y-6">
              {/* Rounds Management */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-500" /> Event Rounds
                  </h3>
                  <button
                    onClick={() =>
                      setRounds([
                        ...rounds,
                        { name: '', description: '', status: 'upcoming', scheduledAt: '', venue: '' },
                      ])
                    }
                    className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Round
                  </button>
                </div>

                <div className="space-y-3">
                  {rounds.map((r, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        placeholder="Round Name"
                        value={r.name}
                        onChange={(e) => {
                          const next = [...rounds];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setRounds(next);
                        }}
                        className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                      <input
                        placeholder="Time / Venue"
                        value={r.scheduledAt}
                        onChange={(e) => {
                          const next = [...rounds];
                          next[idx] = { ...next[idx], scheduledAt: e.target.value };
                          setRounds(next);
                        }}
                        className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                      <select
                        value={r.status}
                        onChange={(e) => {
                          const next = [...rounds];
                          next[idx] = { ...next[idx], status: e.target.value };
                          setRounds(next);
                        }}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        onClick={() => setRounds(rounds.filter((_, i) => i !== idx))}
                        className="sm:col-span-1 text-rose-500 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={saveRounds}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Save Rounds
                </button>
              </div>

              {/* Volunteer Assignment */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <HandHelping className="w-4 h-4 text-emerald-500" /> Assign Volunteers
                  </h3>
                  <button
                    onClick={() =>
                      setVolunteers([...volunteers, { user: '', responsibility: '' }])
                    }
                    className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Assign Volunteer
                  </button>
                </div>

                <div className="space-y-2.5">
                  {volunteers.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <select
                        value={v.user}
                        onChange={(e) => {
                          const next = [...volunteers];
                          next[idx] = { ...next[idx], user: e.target.value };
                          setVolunteers(next);
                        }}
                        className="col-span-5 px-2.5 py-2 rounded-lg border border-slate-200 text-xs"
                      >
                        <option value="">Select Volunteer</option>
                        {allVolunteers.map((av) => (
                          <option key={av._id} value={av._id}>
                            {av.name} ({av.email})
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Responsibility (e.g., QR Check-in Desk)"
                        value={v.responsibility}
                        onChange={(e) => {
                          const next = [...volunteers];
                          next[idx] = { ...next[idx], responsibility: e.target.value };
                          setVolunteers(next);
                        }}
                        className="col-span-6 px-2.5 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                      <button
                        onClick={() => setVolunteers(volunteers.filter((_, i) => i !== idx))}
                        className="col-span-1 text-rose-500 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={saveVolunteers}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  Save Volunteer Assignments
                </button>
              </div>

              {/* Participants List */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" />
                  <h3 className="font-bold text-slate-900">
                    Registered Participants ({registrations.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Participant</th>
                        <th className="px-4 py-3">Type / Team</th>
                        <th className="px-4 py-3">Attendance</th>
                        <th className="px-4 py-3">Current Round</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {registrations.map((r) => (
                        <tr key={r._id}>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{r.user?.name}</p>
                            <p className="text-slate-500">{r.user?.email}</p>
                          </td>
                          <td className="px-4 py-3 capitalize">
                            {r.registrationType}
                            {r.teamName ? ` (${r.teamName})` : ''}
                          </td>
                          <td className="px-4 py-3">
                            {r.checkedIn ? (
                              <span className="text-emerald-600 font-semibold">Checked In</span>
                            ) : (
                              <span className="text-slate-400">Pending</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              defaultValue={r.currentRound || 'Registered'}
                              onBlur={(e) => {
                                if (e.target.value !== r.currentRound) {
                                  updateParticipantRound(r._id, e.target.value);
                                }
                              }}
                              className="px-2 py-1 rounded border border-slate-200 text-xs w-32"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
