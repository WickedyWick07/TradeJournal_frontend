import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 py-6 px-4 text-sm text-slate-500 flex flex-wrap items-center justify-between gap-3">
      <p>© {new Date().getFullYear()} Trade Journal</p>
      <nav className="flex gap-4">
        <Link to="/" className="hover:text-violet-600">Home</Link>
        <Link to="/dashboard" className="hover:text-violet-600">Dashboard</Link>
      </nav>
      <p>For record keeping only. Not financial advice.</p>
    </footer>
  );
}