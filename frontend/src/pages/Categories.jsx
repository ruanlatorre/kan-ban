import React, { useState, useEffect } from 'react';
import api from '../api';
import Sidebar from '../components/Sidebar';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [color, setColor] = useState('#3b82f6');
    const [error, setError] = useState('');

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        if (!name.trim()) return;

        try {
            await api.post('/categories', { name, color });
            setName('');
            fetchCategories();
        } catch (err) {
            setError('Não foi possível criar a categoria. Tente outro nome.');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Tem certeza? Tarefas com essa categoria ficarão sem etiqueta (Em branco).')) {
            try {
                await api.delete(`/categories/${id}`);
                fetchCategories();
            } catch (err) {
                alert('Erro ao apagar categoria.');
            }
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
            <Sidebar />
            
            <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto relative h-screen">
                <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[100px] rounded-full pointer-events-none"></div>

                <header className="mb-10 relative z-10">
                    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                        Categorias
                    </h1>
                    <p className="text-slate-400 mt-2">Gerencie as etiquetas visuais das suas tarefas.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                    
                    {/* Formulário de Criação */}
                    <div className="lg:col-span-1">
                        <form onSubmit={handleCreate} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl flex flex-col gap-5 sticky top-10">
                            <h2 className="text-lg font-semibold text-white mb-2">Nova Categoria</h2>
                            
                            {error && <p className="text-rose-400 bg-rose-500/10 border border-rose-500/20 text-xs p-3 rounded-xl">{error}</p>}

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Nome da Etiqueta</label>
                                <input 
                                    type="text" 
                                    className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 outline-none focus:border-cyan-500/50 text-slate-200 transition" 
                                    value={name} onChange={e => setName(e.target.value)} 
                                    placeholder="Ex: Urgente, Bug, Casa..." 
                                    required 
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Cor</label>
                                <div className="flex gap-4 items-center bg-slate-900/50 border border-white/10 rounded-xl p-2 cursor-pointer focus-within:border-cyan-500/50 transition">
                                    <input 
                                        type="color" 
                                        className="w-10 h-10 border-0 rounded cursor-pointer bg-transparent" 
                                        value={color} onChange={e => setColor(e.target.value)} 
                                    />
                                    <span className="text-sm font-mono text-slate-400 uppercase">{color}</span>
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-xl font-semibold shadow-[0_0_20px_rgba(8,145,178,0.3)] transition-colors mt-2">
                                Salvar Categoria
                            </button>
                        </form>
                    </div>

                    {/* Lista Gerenciável */}
                    <div className="lg:col-span-2">
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl min-h-[400px]">
                            <h2 className="text-lg font-semibold text-white mb-6">Etiquetas Ativas</h2>
                            
                            {categories.length === 0 ? (
                                <div className="text-center text-slate-500 py-20 flex flex-col items-center gap-3">
                                    <span className="text-4xl">🏷️</span>
                                    <p>Nenhuma categoria encontrada.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {categories.map(cat => (
                                        <div key={cat.id} className="flex justify-between items-center bg-slate-900/50 border border-white/5 p-4 rounded-2xl hover:border-white/20 transition group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: cat.color }}></div>
                                                <span className="font-medium text-slate-200">{cat.name}</span>
                                            </div>
                                            <button 
                                                onClick={() => handleDelete(cat.id)}
                                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-500/10 text-rose-400 opacity-0 group-hover:opacity-100 hover:bg-rose-500/20 transition"
                                                title="Apagar Categoria"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Categories;
