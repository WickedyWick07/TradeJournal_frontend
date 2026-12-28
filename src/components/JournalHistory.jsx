import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Shell, { card, btn, input } from './Shell';

const PER_PAGE = 10;

export default function JournalHistory() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('api/fetch-all-journal-entries/')
      .then((r) => { setEntries([...r.data].sort((a, b) => b.date.localeCompare(a.date))); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this trade?')) return;
    try {
      await api.delete(`api/delete-journal-entry/${id}/`);
      setEntries((list) => list.filter((e) => e.id !== id));
    } catch (err) {
      console.error(err);
      window.alert('Could not delete the trade. Try again.');
    }
  };

  const found = entries.filter((e) => e.pair.toLowerCase().includes(search.toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, pages);

  return (
    <Shell title="Trade history">
      <input className={`${input} max-w-sm`} placeholder="Search by pair" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <div className={card}>
        {status === 'loading' && <p>Loading trades…</p>}
        {status === 'error' && <p className="text-red-600">Could not load trades. Refresh to try again.</p>}
        {status === 'ready' && !found.length && <p className="text-slate-500">No trades found.</p>}
        {found.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((e) => (
          <div key={e.id} className="flex flex-wrap justify-between gap-3 border-b border-slate-100 py-3">
            <span>{e.date} · {e.pair} · {e.result} · ${e.pnl}</span>
            <span className="flex gap-4 font-semibold">
              <button className="text-violet-600" onClick={() => navigate(`/view-entry/${e.id}/`, { state: { entryId: e.id } })}>View</button>
              <button className="text-violet-600" onClick={() => navigate(`/update-entry/${e.id}/`, { state: { entryId: e.id } })}>Edit</button>
              <button className="text-red-600" onClick={() => remove(e.id)}>Delete</button>
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <button className={btn} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
        <span>Page {current} of {pages}</span>
        <button className={btn} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
      </div>
    </Shell>
  );
}