import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Shell, { card, btn, input } from './Shell';

const numbers = [['entry_price', 'Entry price'], ['stop_loss_price', 'Stop loss'], ['target_price', 'Target'], ['lot_size', 'Lot size']];
const selects = [['direction', 'Direction', ['long', 'short']], ['result', 'Result', ['win', 'loss', 'break-even']]];

export default function JournalEntry() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ pair: '', date: '', journal: '', textarea: '', entry_price: '', stop_loss_price: '', target_price: '', lot_size: '', direction: '', result: '' });
  const [images, setImages] = useState([]);
  const [journals, setJournals] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('api/fetch-trading-journals/'), api.get('api/fetch-accounts/')])
      .then(([j, a]) => { setJournals(j.data); setAccounts(a.data); })
      .catch(() => setError('Could not load your accounts. Refresh to try again.'));
  }, []);

  const bind = (name) => ({ name, value: form[name], required: name !== 'textarea', className: input, onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const risk = Math.abs(form.entry_price - form.stop_loss_price);
  const ratio = form.entry_price && form.target_price && form.stop_loss_price && risk
    ? (Math.abs(form.target_price - form.entry_price) / risk).toFixed(2) : null;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) =>
      data.append(key, key.endsWith('_price') ? parseFloat(value).toFixed(3) : value));
    images.forEach((image) => data.append('images', image));
    try {
      await api.post('api/create-journal-entry/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Could not save the trade. Check the fields and try again.');
      setSaving(false);
    }
  };

  return (
    <Shell title="Add trade">
      <form onSubmit={submit} className={`${card} max-w-3xl grid sm:grid-cols-2 gap-4`}>
        <label>Pair<input type="text" {...bind('pair')} /></label>
        <label>Trade date<input type="date" {...bind('date')} /></label>
        {selects.map(([name, label, options]) => (
          <label key={name}>{label}
            <select {...bind(name)}>
              <option value="">Select</option>
              {options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
        ))}
        {numbers.map(([name, label]) => <label key={name}>{label}<input type="number" step="any" {...bind(name)} /></label>)}
        <p className="sm:col-span-2 text-slate-600">Planned reward to risk: {ratio ? `${ratio} : 1` : '–'}</p>
        <label className="sm:col-span-2">Account
          <select {...bind('journal')}>
            <option value="">Select an account</option>
            {journals.map((j) => (
              <option key={j.id} value={j.id}>{j.title} ({accounts.find((a) => a.id === j.account)?.account_number})</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">Notes: why you took it, how you felt<textarea rows="4" {...bind('textarea')} /></label>
        <label className="sm:col-span-2">Chart screenshots
          <input type="file" accept="image/*" multiple className={input} onChange={(e) => setImages(Array.from(e.target.files))} />
        </label>
        {error && <p role="alert" className="sm:col-span-2 text-red-600">{error}</p>}
        <button className={`${btn} sm:col-span-2`} disabled={saving}>{saving ? 'Saving…' : 'Save trade'}</button>
      </form>
    </Shell>
  );
}