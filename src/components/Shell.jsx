import { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import AuthContext from '../context/AuthContext';

export const card = 'bg-white rounded-2xl border border-slate-200 shadow-sm p-5';
export const btn = 'bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg';
export const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-600';

const links = [['/dashboard', 'Dashboard'], ['/journal-entry', 'Add trade'], ['/journal-history', 'History'], ['/account-creation', 'Accounts']];

export default function Shell({ title, actions, children }) {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  return (
    <div className="min-h-screen md:flex bg-slate-100 text-slate-900">
      <nav className="bg-slate-950 text-slate-300 p-4 flex md:flex-col gap-2 md:w-56 shrink-0 overflow-x-auto">
        <span className="text-white font-bold text-lg px-3 py-2 whitespace-nowrap">Trade Journal</span>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `px-3 py-2 rounded-lg whitespace-nowrap ${isActive ? 'bg-violet-600 text-white' : 'hover:bg-slate-800'}`}>
            {label}
          </NavLink>
        ))}
        {logout && <button onClick={signOut} className="md:mt-auto px-3 py-2 text-left whitespace-nowrap">Log out</button>}
      </nav>
      <main className="flex-1 min-w-0 p-4 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{title}</h1>
          {actions}
        </div>
        {children}
        <Footer />
      </main>
    </div>
  );
}