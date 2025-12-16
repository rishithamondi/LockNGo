import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { getDashboardRoute } from '../App';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<Role>(Role.USER);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const { login, register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
        let user;
        if (isLogin) {
            user = await login(email, password, role);
        } else {
            user = await register(name, email, password, role);
        }
        navigate(getDashboardRoute(user.role));
    } catch (err: any) {
        setError(err.message || "An error occurred. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setError(null);
  }

  return (
    <div className="flex justify-center items-center py-10">
      <Card className="w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-slate-800 dark:text-slate-100 mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-8 capitalize">
            {isLogin ? `Login as ${role}` : `Sign up as ${role}`}
        </p>
        
        <div className="grid grid-cols-3 gap-2 mb-6 bg-slate-100 dark:bg-slate-900/70 p-1 rounded-lg">
            <button onClick={() => handleRoleChange(Role.USER)} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors capitalize ${role === Role.USER ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>{Role.USER}</button>
            <button onClick={() => handleRoleChange(Role.AGENT)} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors capitalize ${role === Role.AGENT ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>{Role.AGENT}</button>
            <button onClick={() => handleRoleChange(Role.ADMIN)} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors capitalize ${role === Role.ADMIN ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>{Role.ADMIN}</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
          )}
          <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <Button type="submit" isLoading={loading} className="w-full py-3 text-base">
            {isLogin ? 'Login' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => {setIsLogin(!isLogin); setError(null);}} className="ml-1 font-semibold text-cyan-600 dark:text-cyan-400 hover:underline">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </Card>
    </div>
  );
};

export default AuthPage;