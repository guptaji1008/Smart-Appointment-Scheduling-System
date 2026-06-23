import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Banner from '../components/Banner.jsx';
import { AuthShell } from './Login.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Sign up to start booking appointments.">
      <Banner type="error" onClose={() => setError('')}>{error}</Banner>
      <Input label="Name" id="name" name="name" value={form.name} onChange={update} placeholder="Jane Doe" />
      <Input label="Email" id="email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" />
      <Input label="Password" id="password" name="password" type="password" value={form.password} onChange={update} placeholder="At least 6 characters" />
      <Button onClick={handleSubmit} loading={loading} className="w-full">Create account</Button>
      <p className="text-center text-sm text-zinc-500">
        Already have an account? <Link to="/login" className="font-medium text-accent hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
