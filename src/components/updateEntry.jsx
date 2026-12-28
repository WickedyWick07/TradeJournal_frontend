import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import api from '../services/api';
import Shell, { card, btn, input } from './Shell';

const inputs = [['pair', 'Pair', 'text'], ['date', 'Trade date', 'date'], ['entry_price', 'Entry price', 'number'],
  ['stop_loss_price', 'Stop loss', 'number'], ['target_price', 'Target', 'number'], ['lot_size', 'Lot size', 'number']];
const selects = [['direction', 'Direction', ['long', 'short']], ['result', 'Result', ['win', 'loss', 'break-even']]];

export default function UpdateEntry() {
  const entryId = useLocation().state?.entryId;
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (entryId) api.get(`api/fetch-journal-entry/${entryId}/`).then((r) => setEntry(r.data)).catch(() => setError('Could not load this trade.'));
  }, [entryId]);

  if (!entryId) return <Navigate to="/journal-history" replace />;

  const bind = (name) => ({ name, value: entry[name] ?? '', className: input, onChange: (e) => setEntry({ ...entry, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const data = new FormData();
    Object.entries(entry).forEach(([key, value]) => {
      if (key === 'images' || key === 'image' || value === null) return;
      if (value !== '' || key === 'textarea') data.append(key, value);
    });
    files.forEach((file) => data.append('image', file));
    try {
      await api.put(`api/update-journal-entry/${entry.id}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Could not update the trade. Check the fields and try again.');
      setSaving(false);
    }
  };

  return (
    <Shell title="Edit trade">
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!entry && !error && <p>Loading…</p>}
      {entry && (
        <form onSubmit={submit} className={`${card} max-w-3xl grid sm:grid-cols-2 gap-4`}>
          {inputs.map(([name, label, type]) => <label key={name}>{label}<input type={type} step="any" {...bind(name)} /></label>)}
          {selects.map(([name, label, options]) => (
            <label key={name}>{label}
              <select {...bind(name)}>
                <option value="">Select</option>
                {options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          ))}
          <label className="sm:col-span-2">Notes<textarea rows="4" {...bind('textarea')} /></label>
          <label className="sm:col-span-2">Add screenshots
            <input type="file" accept="image/*,.pdf" multiple className={input} onChange={(e) => setFiles(Array.from(e.target.files))} />
          </label>
          <button className={`${btn} sm:col-span-2`} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </form>
      )}
    </Shell>
  );
}