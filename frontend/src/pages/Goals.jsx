// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Sales goals. Everyone sees today's and this week's progress; leads set goals and enter sales.
import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ProgressBar from '../components/ProgressBar';
import { addDays, formatDay, toDateString } from '../dates';

function parseAmount(value) {
  if (value.trim() === '') return undefined;
  return Number(value);
}

export default function Goals() {
  const { isLead } = useAuth();
  const [day, setDay] = useState(() => new Date());
  const [goals, setGoals] = useState(null);
  const [form, setForm] = useState({ dailyGoal: '', sales: '', weeklyGoal: '' });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  const dateString = toDateString(day);

  useEffect(() => {
    setGoals(null);
    setError('');
    setSaved('');
    api(`/goals?date=${dateString}`)
      .then((data) => {
        setGoals(data);
        setForm({
          dailyGoal: data.daily.goal ?? '',
          sales: data.daily.sales ? String(data.daily.sales) : '',
          weeklyGoal: data.weekly.goal ?? '',
        });
      })
      .catch((err) => setError(err.message));
  }, [dateString]);

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaved('');

    const dailyGoal = parseAmount(String(form.dailyGoal));
    const sales = parseAmount(String(form.sales));
    const weeklyGoal = parseAmount(String(form.weeklyGoal));

    const amounts = [dailyGoal, sales, weeklyGoal].filter((value) => value !== undefined);
    if (amounts.some((value) => Number.isNaN(value) || value < 0)) {
      setError('Amounts must be numbers of $0 or more.');
      return;
    }
    if (amounts.length === 0) {
      setError('Enter a goal or a sales total.');
      return;
    }

    setSaving(true);
    try {
      let data = goals;
      if (dailyGoal !== undefined || sales !== undefined) {
        data = await api('/goals/daily', { method: 'PUT', body: { date: dateString, goal: dailyGoal, sales } });
      }
      if (weeklyGoal !== undefined) {
        data = await api('/goals/weekly', { method: 'PUT', body: { date: dateString, goal: weeklyGoal } });
      }
      setGoals(data);
      setSaved('Saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="week-header">
        <button type="button" onClick={() => setDay(addDays(day, -1))}>
          ← Prev
        </button>
        <h1>Sales goals · {formatDay(day)}</h1>
        <button type="button" onClick={() => setDay(addDays(day, 1))}>
          Next →
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {!goals && !error && <p className="muted">Loading goals…</p>}

      {goals && (
        <div className="card">
          <ProgressBar label="Today" sales={goals.daily.sales} goal={goals.daily.goal} />
          <ProgressBar label="This week" sales={goals.weekly.sales} goal={goals.weekly.goal} />
        </div>
      )}

      {isLead && goals && (
        <form className="card" onSubmit={handleSubmit} noValidate>
          <h2>Update goals</h2>
          <div className="row">
            <label>
              Daily goal ($)
              <input type="number" min="0" step="0.01" value={form.dailyGoal} onChange={update('dailyGoal')} />
            </label>
            <label>
              Sales so far today ($)
              <input type="number" min="0" step="0.01" value={form.sales} onChange={update('sales')} />
            </label>
          </div>
          <label>
            Weekly goal ($)
            <input type="number" min="0" step="0.01" value={form.weeklyGoal} onChange={update('weeklyGoal')} />
          </label>
          <div className="row">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            {saved && <span className="success">{saved}</span>}
          </div>
        </form>
      )}
    </section>
  );
}
