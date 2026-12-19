// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Weekly schedule. Everyone sees the week; leads can add, edit and delete shifts.
import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { addDays, formatDay, formatTime, startOfWeek, toDateString } from '../dates';

const EMPTY_FORM = { id: null, user_id: '', date: '', start_time: '09:00', end_time: '17:00' };

export default function Schedule() {
  const { user, isLead } = useAuth();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [shifts, setShifts] = useState([]);
  const [team, setTeam] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = days[6];

  async function loadShifts() {
    const data = await api(`/shifts?start=${toDateString(weekStart)}&end=${toDateString(weekEnd)}`);
    setShifts(data.shifts);
  }

  useEffect(() => {
    setLoading(true);
    loadShifts()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  useEffect(() => {
    if (isLead) {
      api('/users').then((data) => setTeam(data.users)).catch((err) => setError(err.message));
    }
  }, [isLead]);

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.end_time <= form.start_time) {
      setError('End time must be after start time.');
      return;
    }

    const body = {
      user_id: Number(form.user_id),
      date: form.date,
      start_time: form.start_time,
      end_time: form.end_time,
    };

    setSaving(true);
    try {
      if (form.id) {
        await api(`/shifts/${form.id}`, { method: 'PUT', body });
      } else {
        await api('/shifts', { method: 'POST', body });
      }
      setForm(EMPTY_FORM);
      await loadShifts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(shift) {
    setForm({
      id: shift.id,
      user_id: String(shift.user_id),
      date: shift.date,
      start_time: shift.start_time,
      end_time: shift.end_time,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(shift) {
    if (!window.confirm(`Delete ${shift.user_name}'s shift on ${shift.date}?`)) {
      return;
    }
    try {
      await api(`/shifts/${shift.id}`, { method: 'DELETE' });
      await loadShifts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="week-header">
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          ← Prev
        </button>
        {/* AI-GENERATED (GitHub Copilot): Today button that jumps back to the current week. */}
        <button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))}>
          Today
        </button>
        <h1>
          {formatDay(weekStart)} – {formatDay(weekEnd)}
        </h1>
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          Next →
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {isLead && (
        <form className="card shift-form" onSubmit={handleSubmit}>
          <h2>{form.id ? 'Edit shift' : 'Add a shift'}</h2>
          <label>
            Team member
            <select value={form.user_id} onChange={update('user_id')} required>
              <option value="">Choose…</option>
              {team.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input type="date" value={form.date} onChange={update('date')} required />
          </label>
          <div className="row">
            <label>
              Start
              <input type="time" value={form.start_time} onChange={update('start_time')} required />
            </label>
            <label>
              End
              <input type="time" value={form.end_time} onChange={update('end_time')} required />
            </label>
          </div>
          <div className="row">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : form.id ? 'Save changes' : 'Add shift'}
            </button>
            {form.id && (
              <button type="button" className="secondary" onClick={() => setForm(EMPTY_FORM)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {loading && <p className="muted">Loading schedule…</p>}

      <div className="week">
        {days.map((day) => {
          const dateString = toDateString(day);
          const dayShifts = shifts.filter((shift) => shift.date === dateString);
          return (
            <div key={dateString} className="day card">
              <h3>{formatDay(day)}</h3>
              {dayShifts.length === 0 && <p className="muted">No shifts</p>}
              {dayShifts.map((shift) => (
                <div key={shift.id} className={`shift ${shift.user_id === user.id ? 'mine' : ''}`}>
                  <strong>{shift.user_name}</strong>
                  <span>
                    {formatTime(shift.start_time)} – {formatTime(shift.end_time)}
                  </span>
                  {isLead && (
                    <span className="shift-actions">
                      <button type="button" className="link-button" onClick={() => startEdit(shift)}>
                        Edit
                      </button>
                      <button type="button" className="link-button danger" onClick={() => handleDelete(shift)}>
                        Delete
                      </button>
                    </span>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
