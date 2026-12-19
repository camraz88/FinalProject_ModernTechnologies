// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Shift notes feed for handoffs between crews.
import { useEffect, useState } from 'react';
import { api } from '../api';

const MAX_LENGTH = 500;

// SQLite stores times in UTC without a "Z", so add it before converting to local time.
function formatPosted(createdAt) {
  const date = new Date(createdAt.replace(' ', 'T') + 'Z');
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    api('/notes')
      .then((data) => setNotes(data.notes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!body.trim()) {
      setError("Notes can't be empty.");
      return;
    }

    setPosting(true);
    try {
      const data = await api('/notes', { method: 'POST', body: { body } });
      setNotes([data.note, ...notes]);
      setBody('');
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  return (
    <section>
      <h1>Shift Notes</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>
          What should the next crew know?
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={3}
            placeholder="Restocked the size 10s, register 2 is low on change…"
          />
        </label>
        <div className="row spread">
          <span className="muted">
            {body.length}/{MAX_LENGTH}
          </span>
          <button type="submit" disabled={posting}>
            {posting ? 'Posting…' : 'Post note'}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {loading && <p className="muted">Loading notes…</p>}
      {!loading && notes.length === 0 && <p className="muted">No notes yet. Be the first to post one.</p>}
      <ul className="notes">
        {notes.map((note) => (
          <li key={note.id} className="card">
            <p>{note.body}</p>
            <p className="muted">
              {note.author} · {formatPosted(note.created_at)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
