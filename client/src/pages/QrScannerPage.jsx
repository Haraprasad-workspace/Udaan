import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Camera, CameraOff, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import api from '../api/client';

export default function QrScannerPage() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [attendance, setAttendance] = useState({ summary: { total: 0, checkedIn: 0, pending: 0 }, registrations: [] });
  const scannerRef = useRef(null);

  useEffect(() => {
    api.get('/events').then((res) => {
      const list = res.data.events || [];
      setEvents(list);
      if (list.length > 0) setSelectedEventId(list[0]._id);
    });
    return () => {
      stopScanner();
    };
  }, []);

  const loadAttendance = async (eventId) => {
    if (!eventId) return;
    try {
      const res = await api.get(`/attendance/event/${eventId}`);
      setAttendance(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (selectedEventId) loadAttendance(selectedEventId);
  }, [selectedEventId]);

  const submitQrToken = async (token) => {
    if (!token.trim()) return;
    try {
      const res = await api.post('/attendance/scan', {
        qrToken: token.trim(),
        eventId: selectedEventId || undefined,
      });
      setScanResult({
        type: 'success',
        message: res.data.message,
        registration: res.data.registration,
      });
      setManualToken('');
      loadAttendance(selectedEventId);
    } catch (err) {
      const data = err.response?.data;
      setScanResult({
        type: data?.alreadyCheckedIn ? 'warning' : 'error',
        message: data?.message || 'Scan failed',
        registration: data?.registration,
      });
    }
  };

  const startScanner = async () => {
    try {
      const html5Qr = new Html5Qrcode('udaan-qr-reader');
      scannerRef.current = html5Qr;
      setScanning(true);
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          submitQrToken(decodedText);
        },
        () => {}
      );
    } catch {
      setScanning(false);
      setScanResult({
        type: 'error',
        message: 'Could not access camera. You can still paste/enter the QR token below.',
      });
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // ignore
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">QR Attendance System</h1>
          <p className="text-sm text-slate-500">
            Verify participant QR passes and prevent duplicate check-ins in real time.
          </p>
        </div>

        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold"
        >
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scanner Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-amber-500" /> Scanner
            </h3>
            {!scanning ? (
              <button
                onClick={startScanner}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                <Camera className="w-3.5 h-3.5" /> Start Camera
              </button>
            ) : (
              <button
                onClick={stopScanner}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                <CameraOff className="w-3.5 h-3.5" /> Stop Camera
              </button>
            )}
          </div>

          <div
            id="udaan-qr-reader"
            className="w-full min-h-[220px] rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden text-xs text-slate-400"
          >
            {!scanning && 'Camera preview appears here when started'}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQrToken(manualToken);
            }}
            className="space-y-2"
          >
            <label className="block text-xs font-semibold text-slate-600">
              Manual / Handheld Scanner Token Input
            </label>
            <div className="flex gap-2">
              <input
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="UDAAN:regId:eventId:userId:sig"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
              >
                Verify
              </button>
            </div>
          </form>

          {scanResult && (
            <div
              className={`p-4 rounded-xl border text-sm space-y-1 ${
                scanResult.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : scanResult.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {scanResult.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                {scanResult.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                {scanResult.type === 'error' && <XCircle className="w-4 h-4 text-rose-600" />}
                <span>{scanResult.message}</span>
              </div>
              {scanResult.registration && (
                <p className="text-xs opacity-80">
                  Participant: {scanResult.registration.user?.name} ·{' '}
                  {scanResult.registration.teamName || 'Individual'}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Attendance Roster */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900">Event Attendance Roster</h3>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-slate-600">Total: {attendance.summary.total}</span>
              <span className="text-emerald-600">Checked In: {attendance.summary.checkedIn}</span>
              <span className="text-amber-600">Pending: {attendance.summary.pending}</span>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase sticky top-0">
                <tr>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Checked In At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.registrations.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{r.user?.name}</p>
                      <p className="text-slate-500">{r.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize font-semibold">
                      {r.teamName || r.registrationType}
                    </td>
                    <td className="px-4 py-3">
                      {r.checkedIn ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                          Present
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          Not Scanned
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {r.checkedInAt ? new Date(r.checkedInAt).toLocaleTimeString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
