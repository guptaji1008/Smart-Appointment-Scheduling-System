import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Banner from '../components/Banner.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your appointments.">
      <Banner type="error" onClose={() => setError('')}>{error}</Banner>
      <Input label="Email" id="email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" />
      <Input label="Password" id="password" name="password" type="password" value={form.password} onChange={update} placeholder="••••••••" />
      <Button onClick={handleSubmit} loading={loading} className="w-full">Log in</Button>
      <p className="text-center text-sm text-zinc-500">
        No account? <Link to="/register" className="font-medium text-accent hover:underline">Create one</Link>
      </p>
    </AuthShell>
  );
}

// Shared layout shell for the two auth pages.
function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">{title}</h1>
          <p className="text-sm text-zinc-500">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export { AuthShell };
