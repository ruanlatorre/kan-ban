import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <aside className="w-20 md:w-64 bg-white/5 border-r border-white/10 backdrop-blur-xl flex flex-col justify-between hidden sm:flex shrink-0 min-h-screen">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-10 text-white font-bold text-xl md:text-2xl">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">K</div>
                    <span className="hidden md:block tracking-tight">Kanban</span>
                </div>

                <nav className="space-y-2">
                    <button 
                        onClick={() => navigate('/dashboard')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium border transition shadow-sm ${location.pathname === '/dashboard' ? 'bg-white/10 text-white border-white/5' : 'text-slate-400 hover:bg-white/5 border-transparent'}`}
                    >
                        <span className="text-xl">🏠</span> <span className="hidden md:block">Início</span>
                    </button>
                    <button 
                        onClick={() => navigate('/board')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium border transition cursor-pointer ${location.pathname === '/board' ? 'bg-white/10 text-white border-white/5' : 'text-slate-400 hover:bg-white/5 border-transparent'}`}
                    >
                        <span className="text-xl">📋</span> <span className="hidden md:block">Minhas Tarefas</span>
                    </button>
                    <button 
                        onClick={() => navigate('/categories')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium border transition cursor-pointer ${location.pathname === '/categories' ? 'bg-white/10 text-white border-white/5' : 'text-slate-400 hover:bg-white/5 border-transparent'}`}
                    >
                        <span className="text-xl">🏷️</span> <span className="hidden md:block flex-1 text-left">Categorias</span>
                    </button>
                    <button 
                        onClick={() => navigate('/settings')} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium border transition cursor-pointer ${location.pathname === '/settings' ? 'bg-white/10 text-white border-white/5' : 'text-slate-400 hover:bg-white/5 border-transparent'}`}
                    >
                        <span className="text-xl">⚙️</span> <span className="hidden md:block flex-1 text-left">Configurações</span>
                    </button>
                </nav>
            </div>

            <div className="p-6 border-t border-white/10">
                <div onClick={() => navigate('/profile')} className="flex items-center gap-3 cursor-pointer group p-2 rounded-xl hover:bg-white/5 transition">
                    <img 
                        src={user?.avatar || `https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff`} 
                        alt="Profile" 
                        className={`w-10 h-10 rounded-full border transition ${location.pathname === '/profile' ? 'border-blue-400' : 'border-white/20 group-hover:border-blue-400'}`}
                    />
                    <div className="hidden md:block overflow-hidden">
                        <p className="text-sm font-semibold text-slate-200 truncate">{user?.name || 'Usuário'}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
