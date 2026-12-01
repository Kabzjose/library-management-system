import { useCallback, useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function AdminPage() {
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    const [requestResponse, bookingResponse] = await Promise.all([
      fetch(`${API}/borrow-requests`, { headers: authHeaders() }),
      fetch(`${API}/bookings`, { headers: authHeaders() }),
    ]);
    if (!requestResponse.ok || !bookingResponse.ok) throw new Error('Admin access is required to view these records.');
    const [requestData, bookingData] = await Promise.all([requestResponse.json(), bookingResponse.json()]);
    setRequests(requestData); setBookings(bookingData);
  }, []);

  useEffect(() => { refresh().catch((err) => setError(err.message)); }, [refresh]);

  async function updateStatus(id, status) {
    setError('');
    try {
      const response = await fetch(`${API}/borrow-requests/${id}`, {
        method: 'PATCH', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
      });
      if (!response.ok) { const body = await response.json(); throw new Error(body.message || 'Unable to update request.'); }
      await refresh();
    } catch (err) { setError(err.message); }
  }

  return <section>
    <h1>Library administration</h1>
    {error && <p className="form-error" role="alert">{error}</p>}
    <h2>Borrow requests</h2>
    {!requests.length ? <p>No borrow requests.</p> : <ul className="admin-list">{requests.map((item) => <li key={item.id}>
      <span><strong>{item.book.title}</strong> — {item.user.name} · Due {new Date(item.dueDate).toLocaleDateString()} · Fine {Number(item.fineAmount).toFixed(2)}</span>
      <select aria-label={`Status for ${item.book.title}`} value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}>
        {['PENDING', 'APPROVED', 'REJECTED', 'RETURNED'].map((status) => <option key={status}>{status}</option>)}
      </select>
    </li>)}</ul>}
    <h2>Space bookings</h2>
    {!bookings.length ? <p>No bookings.</p> : <ul className="admin-list">{bookings.map((item) => <li key={item.id}>
      <span><strong>{item.space.name}</strong> — {item.user.name} · {new Date(item.date).toLocaleDateString()} · {item.startTime}–{item.endTime}</span><span>{item.status}</span>
    </li>)}</ul>}
  </section>;
}
