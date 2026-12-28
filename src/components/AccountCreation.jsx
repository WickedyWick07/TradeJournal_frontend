import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Shell, { card, btn, input } from './Shell';

const brokers = ['IG GROUP', 'OANDA', 'XM', 'ETORO', 'SAXO BANK', 'PEPPERSTONE', 'INTERACTIVE BROKERS', 'AVATRADE', 'FP MARKETS'];

export default function AccountCreation() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ account_number: '', account_balance: '', broker: '' });
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('api/fetch-accounts/').then((r) => setCount(r.data.length)).catch(console.error);
  }, []);

  const bind = (name) => ({ value: form[name], required: true, className: input, onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('api/create-account/', form);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Could not create the account. Try again.');
      setLoading(false);
    }
  };

  return (
    <Shell title="Accounts">
      {count >= 3 ? (
        <p className={card}>You have 3 accounts, which is the maximum.</p>
      ) : (
        <form onSubmit={submit} className={`${card} max-w-md space-y-4`}>
          <label className="block">Account number<input type="text" maxLength={8} {...bind('account_number')} /></label>
          <label className="block">Starting balance<input type="number" step="0.01" {...bind('account_balance')} /></label>
          <label className="block">Broker
            <select {...bind('broker')}>
              <option value="">Select your broker</option>
              {brokers.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          {error && <p role="alert" className="text-red-600">{error}</p>}
          <button className={`${btn} w-full`} disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
      )}
    </Shell>
  );
}