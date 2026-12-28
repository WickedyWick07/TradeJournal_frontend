import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import api from '../services/api';
import Shell, { card, btn } from './Shell';

const fields = [['date', 'Date'], ['pair', 'Pair'], ['direction', 'Direction'], ['result', 'Result'], ['pnl', 'PnL'],
  ['entry_price', 'Entry price'], ['stop_loss_price', 'Stop loss'], ['target_price', 'Target'], ['lot_size', 'Lot size']];

export default function ViewEntry() {
  const entryId = useLocation().state?.entryId;
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (entryId) api.get(`api/fetch-journal-entry/${entryId}/`).then((r) => setEntry(r.data)).catch(() => setError(true));
  }, [entryId]);

  if (!entryId) return <Navigate to="/journal-history" replace />;

  return (
    <Shell title="Trade details" actions={<button className={btn} onClick={() => navigate('/journal-history')}>Back</button>}>
      {error && <p className="text-red-600">Could not load this trade.</p>}
      {!entry && !error && <p>Loading…</p>}
      {entry && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map(([key, label]) => (
              <div key={key} className={card}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-xl font-bold">{entry[key] ?? '–'}</p>
              </div>
            ))}
          </div>
          <div className={card}>
            <h2 className="font-semibold mb-2">Notes</h2>
            <p className="whitespace-pre-wrap">{entry.textarea || 'No notes entered.'}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {entry.images?.map((img) => <img key={img.id} src={img.image_url} alt="Trade screenshot" className="rounded-xl" />)}
          </div>
        </>
      )}
    </Shell>
  );
}