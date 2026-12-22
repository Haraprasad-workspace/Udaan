import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';

const CATEGORIES = [
  'Technical',
  'Hackathon',
  'Cultural',
  'Workshop',
  'Management',
  'Sports',
  'Gaming',
  'Other',
];

export default function EventFormModal({ isOpen, onClose, onSaved, initialEvent }) {
  const [managers, setManagers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technical',
    venue: '',
    date: '',
    registrationDeadline: '',
    registrationType: 'individual',
    minTeamSize: 1,
    maxTeamSize: 4,
    maxParticipants: 100,
    status: 'upcoming',
    manager: '',
    rulesText: '',
    schedule: [],
  });

  useEffect(() => {
    if (!isOpen) return;
    api
      .get('/events/staff/users')
      .then((res) => setManagers(res.data.managers || []))
      .catch(() => {});

    if (initialEvent) {
      setForm({
        title: initialEvent.title || '',
        description: initialEvent.description || '',
        category: initialEvent.category || 'Technical',
        venue: initialEvent.venue || '',
        date: initialEvent.date ? new Date(initialEvent.date).toISOString().slice(0, 16) : '',
        registrationDeadline: initialEvent.registrationDeadline
          ? new Date(initialEvent.registrationDeadline).toISOString().slice(0, 16)
          : '',
        registrationType: initialEvent.registrationType || 'individual',
        minTeamSize: initialEvent.minTeamSize || 1,
        maxTeamSize: initialEvent.maxTeamSize || 4,
        maxParticipants: initialEvent.maxParticipants || 100,
        status: initialEvent.status || 'upcoming',
        manager: initialEvent.manager?._id || initialEvent.manager || '',
        rulesText: (initialEvent.rules || []).join('\n'),
        schedule: initialEvent.schedule || [],
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: 'Technical',
        venue: '',
        date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
        registrationDeadline: '',
        registrationType: 'individual',
        minTeamSize: 1,
        maxTeamSize: 4,
        maxParticipants: 100,
        status: 'upcoming',
        manager: '',
        rulesText: '',
        schedule: [],
      });
    }
    setError('');
  }, [isOpen, initialEvent]);

  if (!isOpen) return null;

  const addScheduleRow = () => {
    setForm((f) => ({
      ...f,
      schedule: [...f.schedule, { title: '', time: '', venue: '', description: '' }],
    }));
  };

  const updateScheduleRow = (idx, field, value) => {
    setForm((f) => {
      const next = [...f.schedule];
      next[idx] = { ...next[idx], [field]: value };
      return { ...f, schedule: next };
    });
  };

  const removeScheduleRow = (idx) => {
    setForm((f) => ({ ...f, schedule: f.schedule.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        venue: form.venue,
        date: form.date,
        registrationDeadline: form.registrationDeadline || undefined,
        registrationType: form.registrationType,
        minTeamSize: Number(form.minTeamSize),
        maxTeamSize: Number(form.maxTeamSize),
        maxParticipants: Number(form.maxParticipants),
        status: form.status,
        manager: form.manager || undefined,
        rules: form.rulesText
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
        schedule: form.schedule.filter((s) => s.title && s.time),
      };

      if (initialEvent) {
        await api.put(`/events/${initialEvent._id}`, payload);
      } else {
        await api.post('/events', payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save event');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {initialEvent ? 'Edit Event' : 'Create New UDAAN Event'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Event Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., UDAAN RoboWars"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Venue</label>
              <input
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g., Main Auditorium"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Event Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Registration Deadline
              </label>
              <input
                type="datetime-local"
                value={form.registrationDeadline}
                onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Registration Type
              </label>
              <select
                value={form.registrationType}
                onChange={(e) => setForm({ ...form, registrationType: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="individual">Individual</option>
                <option value="team">Team</option>
                <option value="both">Individual &amp; Team</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Max Participants / Teams
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {form.registrationType !== 'individual' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Min Team Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.minTeamSize}
                    onChange={(e) => setForm({ ...form, minTeamSize: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Max Team Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.maxTeamSize}
                    onChange={(e) => setForm({ ...form, maxTeamSize: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {managers.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assigned Event Manager
                </label>
                <select
                  value={form.manager}
                  onChange={(e) => setForm({ ...form, manager: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">Default (Creator)</option>
                  {managers.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Rules (one rule per line)
              </label>
              <textarea
                rows={3}
                value={form.rulesText}
                onChange={(e) => setForm({ ...form, rulesText: e.target.value })}
                placeholder="Bring valid college ID&#10;No plagiarism"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">Event Schedule</label>
              <button
                type="button"
                onClick={addScheduleRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add Slot
              </button>
            </div>
            {form.schedule.map((slot, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Title"
                  value={slot.title}
                  onChange={(e) => updateScheduleRow(idx, 'title', e.target.value)}
                  className="col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  placeholder="Time (e.g. 10:00 AM)"
                  value={slot.time}
                  onChange={(e) => updateScheduleRow(idx, 'time', e.target.value)}
                  className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  placeholder="Venue"
                  value={slot.venue}
                  onChange={(e) => updateScheduleRow(idx, 'venue', e.target.value)}
                  className="col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeScheduleRow(idx)}
                  className="col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
