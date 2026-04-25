import React, { useEffect, useState, useContext } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState({ totalTasks: 0, doneToday: 0, overdue: 0, chartData: [], upcomingTasks: [] });
    const [categories, setCategories] = useState([]);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    
    // Create Task States
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newPriority, setNewPriority] = useState('medio');
    const [newDeadline, setNewDeadline] = useState('');
    const [newCat, setNewCat] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [tagsList, setTagsList] = useState([]);

    const navigate = useNavigate();

    const fetchDashboardData = async () => {
        try {
            const resData = await api.get('/analytics');
            setData(resData.data);
            const resCat = await api.get('/categories');
            setCategories(resCat.data);
            if(resCat.data.length > 0 && !newCat) setNewCat(resCat.data[0].id);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Bom dia';
        if (hour < 18) return 'Boa tarde';
        return 'Boa noite';
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) {
            alert('Por favor, preencha o Título da tarefa.');
            return;
        }

        try {
            await api.post('/tasks', { 
                title: newTaskTitle, 
                description: newDesc,
                deadline: newDeadline || null,
                priority: newPriority,
                category_id: newCat,
                status: 'todo',
                tags: tagsList
            });
            setNewTaskTitle(''); setNewDesc(''); setNewDeadline(''); setNewPriority('medio'); setTagsList([]);
            setCreateModalOpen(false);
            fetchDashboardData();
        } catch (err) {
            alert('Falha ao criar tarefa.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex text-slate-100 font-sans selection:bg-blue-500/30">
            <Sidebar />

            {/* Main Content Workspace */}
            <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto relative">
                <header className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                        {getGreeting()}, {user?.name ? user.name.split(' ')[0] : 'Usuário'}
                    </h1>
                    <p className="text-slate-400 mt-2">Aqui está o seu panorama de produtividade.</p>
                </header>

                {/* Métricas Globais (Glassmorphism) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full pointer-events-none"></div>
                        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Tarefas Ativas</h3>
                        <p className="text-5xl font-bold text-white">{data.totalTasks}</p>
                    </div>
                    <div className="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 blur-3xl rounded-full pointer-events-none"></div>
                        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Concluídas Hoje</h3>
                        <p className="text-5xl font-bold text-emerald-400">{data.doneToday}</p>
                    </div>
                    <div className="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500/20 blur-3xl rounded-full pointer-events-none"></div>
                        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Atrasadas</h3>
                        <p className="text-5xl font-bold text-rose-400">{data.overdue}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Gráfico Semanal */}
                    <div className="col-span-1 lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl h-[400px]">
                        <h3 className="text-slate-200 font-semibold mb-6 flex items-center gap-2">
                             📈 Concluídas (Últimos 7 dias)
                        </h3>
                        <ResponsiveContainer width="100%" height="85%">
                            <BarChart data={data.chartData}>
                                <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc' }} 
                                />
                                <Bar dataKey="Concluidas" fill="#3b82f6" radius={[6, 6, 6, 6]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Lista Próximas a Vencer */}
                    <div className="col-span-1 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl flex flex-col">
                        <h3 className="text-slate-200 font-semibold mb-6 flex items-center gap-2">
                             ⏳ Próximas a Vencer
                        </h3>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-white/10">
                            {data.upcomingTasks && data.upcomingTasks.length > 0 ? (
                                data.upcomingTasks.map(task => (
                                    <div key={task.id} className="bg-white/5 hover:bg-white/10 transition border border-white/5 p-4 rounded-2xl">
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-medium text-slate-200 line-clamp-1">{task.title}</p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded font-medium uppercase tracking-wider ${task.priority === 'urgente' ? 'bg-rose-500/20 text-rose-400' : task.priority === 'baixo' ? 'bg-slate-500/20 text-slate-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                                {task.priority || 'médio'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-end mt-3">
                                            {task.category_name ? (
                                                <span className="text-[10px] font-medium px-2 py-1 rounded-md bg-white/5 border border-white/10" style={{color: task.category_color}}>
                                                    {task.category_name}
                                                </span>
                                            ) : <span></span>}
                                            <span className="text-xs text-slate-500 font-medium">
                                                {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'Sem prazo'}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-500 flex-col gap-2">
                                    <span className="text-3xl">☕</span>
                                    <p className="text-sm">Tudo tranquilo por aqui.</p>
                                </div>
                            )}
                        </div>
                        <button onClick={() => navigate('/board')} className="mt-6 w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-300 rounded-xl transition">
                            Ver todas as tarefas →
                        </button>
                    </div>
                </div>
            </main>

            {/* Float Action Button */}
            <button 
                onClick={() => setCreateModalOpen(true)}
                className="fixed bottom-10 right-10 w-16 h-16 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-[0_0_40px_rgba(37,99,235,0.4)] flex items-center justify-center text-3xl font-light transition-transform hover:scale-110 active:scale-95 z-40 border border-blue-400/30"
                title="Nova Tarefa"
            >
                +
            </button>

            {/* Modal de Criação (Glassmorphism overlay) */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-xl w-full p-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-600/10 blur-3xl rounded-full pointer-events-none"></div>
                        
                        <div className="flex justify-between items-center mb-6 relative">
                            <h2 className="text-2xl font-bold text-white">Criar Nova Tarefa</h2>
                            <button onClick={() => setCreateModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition">&times;</button>
                        </div>
                        
                        <form onSubmit={handleCreateSubmit} className="space-y-5 relative">
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Título *</label>
                                <input type="text" className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-slate-200 placeholder-slate-600 transition" placeholder="Ex: Finalizar relatórios..." value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Descrição</label>
                                <textarea className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 h-24 resize-none text-slate-200 placeholder-slate-600 transition" placeholder="Detalhes (Opcional)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Categoria</label>
                                    <select className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition appearance-none" value={newCat} onChange={e => setNewCat(e.target.value)}>
                                        {categories.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Prioridade</label>
                                    <select className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition appearance-none" value={newPriority} onChange={e => setNewPriority(e.target.value)}>
                                        <option value="baixo" className="bg-slate-900">Baixa</option>
                                        <option value="medio" className="bg-slate-900">Média</option>
                                        <option value="urgente" className="bg-slate-900">Urgente</option>
                                    </select>
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Prazo</label>
                                    <input type="date" className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition" value={newDeadline} onChange={e => setNewDeadline(e.target.value)} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Tags</label>
                                <div className="border border-white/10 rounded-xl p-2 flex flex-wrap gap-2 items-center bg-slate-950 min-h-[50px] focus-within:border-blue-500/50 transition">
                                    {tagsList.map(tag => (
                                        <span key={tag} className="bg-white/10 text-slate-200 px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-white/5">
                                            {tag} <button type="button" onClick={() => setTagsList(tagsList.filter(t=>t!==tag))} className="hover:text-rose-400">&times;</button>
                                        </span>
                                    ))}
                                    <input type="text" className="flex-1 bg-transparent outline-none text-sm p-1 placeholder-slate-600 text-slate-200" placeholder="Digite e aperte Enter..." value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ',') {
                                            e.preventDefault();
                                            const val = tagInput.trim().replace(',', '');
                                            if (val && !tagsList.includes(val)) {
                                                setTagsList([...tagsList, val]);
                                            }
                                            setTagInput('');
                                        }
                                    }} />
                                </div>
                            </div>
                            <div className="pt-6">
                                <button type="submit" className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:bg-blue-500 transition-colors">Criar Tarefa</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
