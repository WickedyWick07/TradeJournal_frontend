import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';
import api from '../services/api';
import Shell, { card, btn, input } from './Shell';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const money = (n) => `${n < 0 ? '-' : ''}$${Math.abs(n).toFixed(2)}`;
const tone = (n) => (n > 0 ? 'text-green-600' : n < 0 ? 'text-red-600' : 'text-slate-500');
const sum = (list) => list.reduce((total, e) => total + (Number(e.pnl) || 0), 0);
const groupBy = (list, key) => list.reduce((out, e) => ({ ...out, [key(e)]: [...(out[key(e)] || []), e] }), {});

export default function Dashboard() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState('');
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading');
  const [month, setMonth] = useState(new Date());
  const [openId, setOpenId] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api.get('api/fetch-accounts/').then((r) => setAccounts(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    let stale = false;
    const load = async () => {
      setStatus('loading');
      try {
        let list;
        if (accountId) {
          let { data } = await api.get('api/journal-entries/', { params: { account_id: accountId } });
          list = data.results;
          while (data.next) {
            ({ data } = await api.get(data.next));
            list = list.concat(data.results);
          }
        } else {
          list = (await api.get('api/fetch-all-journal-entries/')).data;
        }
        if (stale) return;
        setEntries([...list].sort((a, b) => a.date.localeCompare(b.date)));
        setStatus('ready');
      } catch (err) {
        console.error(err);
        if (!stale) setStatus('error');
      }
    };
    load();
    return () => { stale = true; };
  }, [accountId, version]);

  const remove = async (id) => {
    if (!window.confirm('Delete this trade?')) return;
    try {
      await api.delete(`api/delete-journal-entry/${id}/`);
      setVersion((v) => v + 1);
    } catch (err) {
      console.error(err);
      window.alert('Could not delete the trade. Try again.');
    }
  };

  const wins = entries.filter((e) => e.result === 'win');
  const losses = entries.filter((e) => e.result === 'loss');
  const avgWin = wins.length ? sum(wins) / wins.length : 0;
  const avgLoss = losses.length ? sum(losses) / losses.length : 0;
  let running = 0, peak = 0, drawdown = 0;
  const curve = entries.map((e) => {
    running += Number(e.pnl) || 0;
    peak = Math.max(peak, running);
    drawdown = Math.max(drawdown, peak - running);
    return running;
  });
  const stats = [
    ['Net P&L', money(sum(entries)), tone(sum(entries))],
    ['Win rate', wins.length + losses.length ? `${Math.round((100 * wins.length) / (wins.length + losses.length))}%` : '–'],
    ['Profit factor', sum(losses) ? Math.abs(sum(wins) / sum(losses)).toFixed(2) : '–'],
    ['Avg win / loss', `${money(avgWin)} / ${money(avgLoss)}`],
    ['Max drawdown', money(-drawdown)],
  ];

  const days = groupBy(entries, (e) => e.date.slice(0, 10));
  const year = month.getFullYear(), m = month.getMonth();
  const prefix = `${year}-${String(m + 1).padStart(2, '0')}`;
  const cells = [
    ...Array(new Date(year, m, 1).getDay()).fill(null),
    ...Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) => i + 1),
  ];
  const account = accounts.find((a) => String(a.id) === accountId);

  const actions = (
    <div className="flex gap-2">
      <select className={input} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
        <option value="">All accounts</option>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.account_number} - {a.broker}</option>)}
      </select>
      <button className={`${btn} whitespace-nowrap`} onClick={() => navigate('/journal-entry')}>Add trade</button>
    </div>
  );

  return (
    <Shell title="Dashboard" actions={actions}>
      {account && <p className="text-slate-600">Account balance: ${account.account_balance}</p>}
      {status === 'loading' && <p>Loading trades…</p>}
      {status === 'error' && <p className="text-red-600">Could not load trades. Refresh to try again.</p>}
      {status === 'ready' && (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
            {stats.map(([label, value, color]) => (
              <div key={label} className={card}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className={`text-xl font-bold mt-1 ${color || ''}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className={`${card} lg:col-span-2`}>
              <h2 className="font-semibold mb-3">{account ? 'Account balance over time' : 'Cumulative P&L'}</h2>
              <div className="h-64">
                <Line
                  data={{ labels: entries.map((e) => e.date), datasets: [{ data: curve.map((v) => v + (Number(account?.initial_balance) || 0)), borderColor: '#7c3aed', backgroundColor: 'rgba(124,58,237,0.12)', fill: true, tension: 0.2 }] }}
                  options={{ maintainAspectRatio: false }}
                />
              </div>
            </div>
            <div className={card}>
              <h2 className="font-semibold mb-3">P&L by pair</h2>
              {Object.entries(groupBy(entries, (e) => e.pair.toUpperCase())).map(([pair, list]) => (
                <p key={pair} className="flex justify-between py-1">
                  <span>{pair} ({list.length})</span>
                  <span className={tone(sum(list))}>{money(sum(list))}</span>
                </p>
              ))}
            </div>
          </div>

          <div className={card}>
            <div className="flex items-center justify-between mb-3">
              <button className={btn} aria-label="Previous month" onClick={() => setMonth(new Date(year, m - 1, 1))}>‹</button>
              <h2 className="font-semibold text-center">
                {month.toLocaleString('en', { month: 'long', year: 'numeric' })}
                <span className={`ml-3 ${tone(sum(entries.filter((e) => e.date.startsWith(prefix))))}`}>
                  {money(sum(entries.filter((e) => e.date.startsWith(prefix))))}
                </span>
              </h2>
              <button className={btn} aria-label="Next month" onClick={() => setMonth(new Date(year, m + 1, 1))}>›</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d} className="text-center text-slate-500">{d}</span>)}
              {cells.map((day, i) => {
                const list = days[`${prefix}-${String(day).padStart(2, '0')}`];
                const total = list ? sum(list) : 0;
                const bg = !list ? 'bg-slate-50' : total > 0 ? 'bg-green-100' : total < 0 ? 'bg-red-100' : 'bg-amber-100';
                return day ? (
                  <div key={i} className={`min-h-[4rem] rounded-lg p-1 overflow-hidden ${bg}`}>
                    <span className="text-slate-500">{day}</span>
                    {list && <p className={`font-bold ${tone(total)}`}>{money(total)}</p>}
                    {list && <p className="text-slate-500">{list.length} trade{list.length > 1 ? 's' : ''}</p>}
                  </div>
                ) : <span key={i} />;
              })}
            </div>
          </div>

          <div className={card}>
            <h2 className="font-semibold mb-2">Trades</h2>
            {!entries.length && <p className="text-slate-500">No trades yet. Add your first one.</p>}
            {[...entries].reverse().map((e) => (
              <div key={e.id} className="border-t border-slate-100 py-3">
                <button className="w-full flex justify-between gap-2 text-left" onClick={() => setOpenId(openId === e.id ? null : e.id)}>
                  <span>{e.date} · {e.pair} · {e.direction}</span>
                  <span className={`font-semibold ${tone(Number(e.pnl))}`}>{money(Number(e.pnl) || 0)}</span>
                </button>
                {openId === e.id && (
                  <div className="mt-3 text-sm space-y-3">
                    <p>Entry {e.entry_price}, stop {e.stop_loss_price}, target {e.target_price}, lot size {e.lot_size}, result {e.result}</p>
                    {e.textarea && <p className="text-slate-600">{e.textarea}</p>}
                    <div className="flex flex-wrap gap-2">
                      {e.images?.map((img) => <img key={img.id} src={img.image_url} alt="Trade chart" className="w-48 rounded-lg" />)}
                    </div>
                    <button className={btn} onClick={() => navigate(`/update-entry/${e.id}/`, { state: { entryId: e.id } })}>Update</button>
                    <button className="ml-3 text-red-600 font-semibold" onClick={() => remove(e.id)}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}