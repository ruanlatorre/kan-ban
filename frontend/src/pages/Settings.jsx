import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleWipeData = async () => {
        if (!window.confirm('⚠️ ALERTA VERMELHO: Isso vai deletar TODAS as suas tarefas e categorias para sempre. Tem certeza ABSOLUTA?')) return;
        
        try {
            // Se existisse a rota de WIPE no backend, chamaríamos:
            // await api.delete('/user/wipe');
            alert('Função simulada de Wipe. Back-end precisaria da rota /wipe.');
        } catch (err) {
            alert('Não foi possível limpar os dados.');
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
            <Sidebar />
            
            <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto relative h-screen">
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-slate-800/20 blur-[120px] rounded-full pointer-events-none"></div>

                <header className="mb-10 relative z-10">
                    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                        Configurações do Sistema
                    </h1>
                    <p className="text-slate-400 mt-2">Visão geral do sistema e controles perigosos.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    
                    {/* Painel de Info */}
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl flex flex-col gap-6">
                        <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                            <span className="text-4xl">🛠️</span>
                            <div>
                                <h3 className="font-semibold text-lg text-white">Status da Aplicação</h3>
                                <p className="text-sm text-slate-400">Versão Kanban 2.0.0 (Dark Native)</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-slate-900/50 border border-white/5 p-4 rounded-xl">
                                <span className="text-sm font-medium text-slate-300">Tema Base</span>
                                <span className="text-xs font-bold uppercase tracking-wide bg-blue-500/20 text-blue-400 px-3 py-1 rounded">Glassmorphism</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-900/50 border border-white/5 p-4 rounded-xl">
                                <span className="text-sm font-medium text-slate-300">Banco de Dados</span>
                                <span className="text-xs font-bold uppercase tracking-wide bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded">SQLite 3 Primitivo</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-900/50 border border-white/5 p-4 rounded-xl">
                                <span className="text-sm font-medium text-slate-300">Renderização em Tempo Real</span>
                                <span className="text-xs font-bold uppercase tracking-wide bg-amber-500/20 text-amber-400 px-3 py-1 rounded">Optimistic UI Ativa</span>
                            </div>
                        </div>
                    </div>

                    {/* Painel de Cuidado */}
                    <div className="bg-white/5 backdrop-blur-xl border border-rose-500/20 p-8 rounded-3xl shadow-2xl flex flex-col gap-6">
                        <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                            <span className="text-4xl">⚠️</span>
                            <div>
                                <h3 className="font-semibold text-lg text-rose-400">Zona de Perigo</h3>
                                <p className="text-sm text-slate-400">Ações irreversíveis na sua conta.</p>
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col gap-4">
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Estas opções estão disponíveis para garantir a sua autonomia em cima dos dados que foram armazenados na plataforma localmente e no back-end.
                            </p>
                            
                            <button 
                                onClick={handleWipeData}
                                className="mt-auto w-full flex items-center justify-center gap-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 py-4 rounded-xl font-semibold transition"
                            >
                                <span>🧹</span> Zerar todos os Dados da Conta
                            </button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default Settings;
