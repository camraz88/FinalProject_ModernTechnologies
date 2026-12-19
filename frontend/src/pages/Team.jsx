// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Team page where leads can change each member's role.
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Team() {
  const { user, isLead } = useAuth();
  const [team, setTeam] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLead) {
      api('/users')
        .then((data) => setTeam(data.users))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [isLead]);

  if (!isLead) {
    return <Navigate to="/schedule" replace />;
  }

  async function changeRole(member, role) {
    setError('');
    try {
      const data = await api(`/users/${member.id}/role`, { method: 'PATCH', body: { role } });
      setTeam(team.map((m) => (m.id === member.id ? data.user : m)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h1>Team</h1>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading team…</p>}
      <ul className="team">
        {team.map((member) => (
          <li key={member.id} className="card row spread">
            <span>
              <strong>{member.name}</strong>
              <br />
              <span className="muted">{member.email}</span>
            </span>
            {member.id === user.id ? (
              <span className="badge">Lead (you)</span>
            ) : (
              <select value={member.role} onChange={(e) => changeRole(member, e.target.value)}>
                <option value="associate">Associate</option>
                <option value="lead">Lead</option>
              </select>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
