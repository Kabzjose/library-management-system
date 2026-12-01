import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API}/spaces`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then((response) => { if (!response.ok) throw new Error('Unable to load spaces.'); return response.json(); })
      .then(setSpaces).catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit booking.');
      setMessage('Your booking request was submitted.');
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (err) {
      setError(err.message || 'Unable to submit booking.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-panel">
      <h1>Book a library space</h1>
      <form onSubmit={handleSubmit}>
        <label className="field"><span>Space</span><select required value={form.spaceId} onChange={(e) => setForm({ ...form, spaceId: e.target.value })}><option value="">Choose a space</option>{spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}</select></label>
        <label className="field"><span>Date</span><input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label className="field"><span>Start time</span><input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></label>
        <label className="field"><span>End time</span><input type="time" required min={form.startTime || undefined} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button disabled={busy}>{busy ? 'Submitting…' : 'Submit booking request'}</button>
      </form>
    </section>
  );
}
