import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const input = 'w-full p-3 rounded-md border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-violet-600';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await login(email, password);
      if (result.success) return navigate('/dashboard');
      console.error('Login error:', result.error);
      setError('Login failed. Check your email and password, then try again.');
    } catch (err) {
      console.error('Login error:', err);
      setError('Could not reach the server. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-black px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold mb-6">Log in to your account</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium">
            Email address
            <input type="email" className={`${input} mt-1`} value={email}
              onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input type="password" className={`${input} mt-1`} value={password}
              onChange={(e) => setPassword(e.target.value)} required />
          </label>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold py-3 rounded-md flex items-center justify-center">
            {loading && <Loader2 size={18} className="mr-2 animate-spin" />}
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Don’t have an account?{' '}
          <button onClick={() => navigate('/register')} className="text-violet-600 underline">Sign up</button>
        </p>
      </div>
    </div>
  );
};

export default Login;