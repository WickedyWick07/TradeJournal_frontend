import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const fields = [
  ['first_name', 'First name', 'text'],
  ['last_name', 'Last name', 'text'],
  ['email', 'Email', 'email'],
  ['password', 'Password', 'password'],
  ['username', 'Username', 'text'],
];

const Register = () => {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', username: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { register, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    const { username, first_name, last_name, email, password } = form;
    try {
      const response = await register(username, first_name, last_name, email, password);
      if (!response.success) {
        setMessage('Registration failed. Check your details and try again.');
        return;
      }
      try {
        const loginResponse = await login(email, password);
        if (loginResponse.success) return navigate('/account-creation');
      } catch (err) {
        console.error('Error logging in after registration', err);
      }
      setMessage('Your account was created, but automatic login failed. Please log in.');
    } catch (err) {
      console.error('Error registering user', err.response ? err.response.data : err);
      setMessage('Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-black px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold mb-6">Create your account</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {fields.map(([name, label, type]) => (
            <label key={name} className="block text-sm font-medium">
              {label}
              <input type={type} name={name} value={form[name]} required
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                className="mt-1 w-full p-3 rounded-md border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-violet-600" />
            </label>
          ))}

          {message && <p role="alert" className="text-sm text-red-600">{message}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold py-3 rounded-md flex items-center justify-center">
            {loading && <Loader2 size={18} className="mr-2 animate-spin" />}
            {loading ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="text-violet-600 underline">Log in</button>
        </p>
      </div>
    </div>
  );
};

export default Register;