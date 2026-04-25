import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Credenciais inválidas. Tente novamente.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-slate-100 font-sans relative overflow-hidden">
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 blur-[100px] rounded-full pointer-events-none"></div>
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 blur-[100px] rounded-full pointer-events-none"></div>
            
            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-10 rounded-3xl shadow-2xl w-full max-w-md relative z-10">
                <div className="flex justify-center mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                        <span className="text-2xl font-bold text-white">K</span>
                    </div>
                </div>
                
                <h2 className="text-3xl font-bold mb-2 text-center text-white">Bem-vindo de volta</h2>
                <p className="text-center text-slate-400 mb-8">Gerencie suas tarefas com estilo e eficiência.</p>
                
                {error && <p className="text-rose-400 bg-rose-500/10 border border-rose-500/20 text-sm p-3 rounded-xl mb-6 text-center font-medium">{error}</p>}
                
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">E-mail</label>
                        <input 
                            type="email" 
                            className="w-full border border-white/10 bg-slate-900/50 backdrop-blur rounded-xl p-3 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-slate-200 transition" 
                            value={email} onChange={e => setEmail(e.target.value)} required 
                            placeholder="seu@email.com"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Senha</label>
                        <input 
                            type="password" 
                            className="w-full border border-white/10 bg-slate-900/50 backdrop-blur rounded-xl p-3 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-slate-200 transition" 
                            value={password} onChange={e => setPassword(e.target.value)} required 
                            placeholder="••••••••"
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3.5 rounded-xl font-semibold mt-2 shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-colors tracking-wide">
                        Entrar no Kanban
                    </button>
                </form>
                
                <p className="mt-8 text-center text-sm text-slate-400 font-medium">
                    Não tem uma conta? <Link to="/register" className="text-blue-400 hover:text-blue-300 transition-colors font-bold underline decoration-blue-500/30 underline-offset-4">Cadastre-se</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
