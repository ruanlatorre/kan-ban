import React, { useState, useEffect, useContext } from 'react';
import { DndContext, closestCorners, useDraggable, useDroppable, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const columns = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'in_progress', title: 'Fazendo' },
  { id: 'done', title: 'Concluído' }
];

const DroppableColumn = ({ col, tasks, onEdit, onDelete, onComplete }) => {
    const { setNodeRef } = useDroppable({ id: col.id });
    
    return (
        <div ref={setNodeRef} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl w-80 min-w-[320px] p-5 flex flex-col shadow-inner">
            <h3 className="font-semibold text-slate-300 mb-5 flex items-center">{col.title} <span className="text-xs bg-white/10 text-slate-300 px-2.5 py-1 rounded-full ml-auto">{tasks.length}</span></h3>
            <div className="flex-1 space-y-4 min-h-[200px]">
                {tasks.map(task => <DraggableTask key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} colId={col.id} />)}
                {tasks.length === 0 && <div className="text-center text-slate-500 text-sm mt-6 mb-6">Vazio</div>}
            </div>
        </div>
    );
};

const DraggableTask = ({ task, onEdit, onDelete, onComplete, colId }) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: task.id });
    const style = transform ? { transform: CSS.Translate.toString(transform), zIndex: 10 } : undefined;

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-lg hover:shadow-cyan-500/10 hover:border-white/20 transition group relative">
            
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5 z-20">
                {colId !== 'done' && (
                    <button type="button" onClick={(e) => { e.stopPropagation(); onComplete(task); }} className="w-7 h-7 flex items-center justify-center bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg transition" title="Concluir">✓</button>
                )}
                <button type="button" onClick={(e) => { e.stopPropagation(); onEdit(task); }} className="w-7 h-7 flex items-center justify-center bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition" title="Editar">✏️</button>
                <button type="button" onClick={(e) => { e.stopPropagation(); onDelete(task.id); }} className="w-7 h-7 flex items-center justify-center bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg transition" title="Deletar">🗑️</button>
            </div>

            <p className="font-semibold text-slate-200 pr-16">{task.title}</p>
            {task.description && <p className="text-xs text-slate-400 mt-2 leading-relaxed">{task.description}</p>}
            
            <div className="flex flex-wrap gap-1.5 mt-4">
                 {task.tags && task.tags.map(tag => (
                     <span key={tag} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-white/5">#{tag}</span>
                 ))}
            </div>

            <div className="flex mt-4 pt-4 border-t border-white/5 justify-between items-center">
                <span className={`text-[10px] px-2 py-1 rounded tracking-wide capitalize font-bold ${task.priority === 'urgente' ? 'bg-rose-500/20 text-rose-400' : task.priority === 'baixo' ? 'bg-slate-700 text-slate-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {task.priority || 'médio'}
                </span>
                {task.category_name && <span className="text-[10px] font-bold px-2 py-1 rounded bg-white/5 border border-white/10" style={{color: task.category_color}}>{task.category_name}</span>}
            </div>
            
            {task.deadline && (
                 <div className="text-[10px] uppercase font-semibold text-slate-500 mt-3 text-right">
                     Prazo: {new Date(task.deadline).toLocaleDateString()}
                 </div>
            )}
        </div>
    );
};

const KanbanBoard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [categories, setCategories] = useState([]);
    
    // States globais de Interação
    const [formError, setFormError] = useState('');
    const [editingTask, setEditingTask] = useState(null);

    // Form states (Criação)
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newPriority, setNewPriority] = useState('medio');
    const [newDeadline, setNewDeadline] = useState('');
    const [newCat, setNewCat] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [tagsList, setTagsList] = useState([]);

    // Edit modal states
    const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medio', deadline: '', category_id: '', tags: [] });
    const [editTagInput, setEditTagInput] = useState('');

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
            const resCat = await api.get('/categories');
            
            if (resCat.data.length === 0) {
                localStorage.clear();
                window.location.href = '/login';
                return;
            }

            setCategories(resCat.data);
            if(resCat.data.length > 0 && !newCat) setNewCat(resCat.data[0].id);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleTagKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = tagInput.trim().replace(',', '');
            if (val && !tagsList.includes(val)) {
                setTagsList([...tagsList, val]);
            }
            setTagInput('');
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        setFormError('');
        
        if (!newTaskTitle.trim()) {
            setFormError('Por favor, preencha o Título da tarefa.');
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
            fetchTasks();
        } catch (err) {
            setFormError('Falha no sistema ao criar. Tente novamente.');
        }
    };

    const handleDelete = async (id) => {
        if(window.confirm('Tem certeza que deseja deletar essa tarefa permanentemente?')) {
            const oldTasks = [...tasks];
            setTasks(tasks.filter(t => t.id !== id));
            
            try {
                await api.delete(`/tasks/${id}`);
                api.get('/tasks').then(res => setTasks(res.data));
            } catch(e) {
                alert('Erro ao apagar tarefa.');
                setTasks(oldTasks);
            }
        }
    };

    const handleComplete = async (task) => {
        const oldTasks = [...tasks];
        setTasks(tasks.map(t => t.id === task.id ? { ...t, status: 'done' } : t));
        
        try {
            await api.put(`/tasks/${task.id}/status`, { status: 'done' });
            api.get('/tasks').then(res => setTasks(res.data));
        } catch(e) {
            setTasks(oldTasks);
        }
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setEditForm({
            title: task.title,
            description: task.description || '',
            priority: task.priority || 'medio',
            deadline: task.deadline ? task.deadline.split('T')[0] : '',
            category_id: task.category_id || (categories.length > 0 ? categories[0].id : ''),
            tags: task.tags || []
        });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if(!editForm.title.trim()) {
            alert('A tarefa precisa ter um título.');
            return;
        }
        
        const oldTasks = [...tasks];
        setTasks(tasks.map(t => t.id === editingTask.id ? { 
            ...t, 
            ...editForm, 
            category_name: categories.find(c => c.id == editForm.category_id)?.name || t.category_name,
            category_color: categories.find(c => c.id == editForm.category_id)?.color || t.category_color,
        } : t));
        
        setEditingTask(null);

        try {
            await api.put(`/tasks/${editingTask.id}`, editForm);
            api.get('/tasks').then(res => setTasks(res.data));
        } catch(e) {
            alert('Não foi possível salvar a edição.');
            setTasks(oldTasks);
        }
    };

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        if (!over) return;
        const taskId = active.id;
        const newStatus = over.id; 
        const task = tasks.find(t => t.id === taskId);
        
        if (task && task.status !== newStatus) {
            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
            try { await api.put(`/tasks/${taskId}/status`, { status: newStatus }); } catch (e) { fetchTasks(); }
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
            <Sidebar />
            
            <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto relative flex flex-col h-screen">
                <header className="mb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                            Minhas Tarefas
                        </h1>
                        <p className="text-slate-400 mt-2">Arraste para organizar o seu status.</p>
                    </div>
                </header>

                {/* Criação Rápida Superior */}
                <form onSubmit={handleCreateTask} className="mb-10 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col gap-5">
                    {formError && <div className="text-sm text-rose-400 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 font-medium">{formError}</div>}
                    <div className="flex flex-wrap gap-5">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Título *</label>
                            <input type="text" placeholder="Design Review..." className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-slate-200 placeholder-slate-600 transition" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                        </div>
                        <div className="w-40">
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Prioridade</label>
                            <select className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition appearance-none" value={newPriority} onChange={e => setNewPriority(e.target.value)}>
                                <option value="baixo" className="bg-slate-900">Baixa</option>
                                <option value="medio" className="bg-slate-900">Média</option>
                                <option value="urgente" className="bg-slate-900">Urgente</option>
                            </select>
                        </div>
                        <div className="w-40">
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Categoria</label>
                            <select className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition appearance-none" value={newCat} onChange={e => setNewCat(e.target.value)}>
                                {categories.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>)}
                            </select>
                        </div>
                        <div className="w-40">
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Prazo</label>
                            <input type="date" className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500/50 text-slate-200 transition color-scheme-dark" value={newDeadline} onChange={e => setNewDeadline(e.target.value)} />
                        </div>
                    </div>
                    
                    <div className="flex gap-5 items-end">
                        <div className="flex-1">
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Tags (Enter)</label>
                            <div className="border border-white/10 rounded-xl p-2 flex flex-wrap gap-2 items-center bg-slate-900/50 min-h-[50px] focus-within:border-blue-500/50 transition">
                                {tagsList.map(tag => (
                                    <span key={tag} className="bg-white/10 text-slate-200 px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-white/5">
                                        {tag} <button type="button" onClick={() => setTagsList(tagsList.filter(t=>t!==tag))} className="hover:text-rose-400">&times;</button>
                                    </span>
                                ))}
                                <input type="text" className="flex-1 bg-transparent outline-none text-sm p-1 placeholder-slate-600 text-slate-200" placeholder="Nova tag..." value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={handleTagKeyDown} />
                            </div>
                        </div>
                        <button type="submit" className="bg-blue-600 text-white px-8 py-3.5 h-[50px] rounded-xl font-semibold shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:bg-blue-500 transition-colors">Criar Tarefa</button>
                    </div>
                </form>

                <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                    <div className="flex gap-8 flex-1 overflow-x-auto pb-8 scrollbar-thin scrollbar-thumb-white/10">
                        {columns.map(col => (
                            <DroppableColumn key={col.id} col={col} tasks={tasks.filter(t => t.status === col.id)} onEdit={openEditModal} onDelete={handleDelete} onComplete={handleComplete} />
                        ))}
                    </div>
                </DndContext>

                {/* Modal de Edição Restilizado */}
                {editingTask && (
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                        <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-xl w-full p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-600/10 blur-3xl rounded-full pointer-events-none"></div>
                            
                            <div className="flex justify-between items-center mb-6 relative">
                                <h2 className="text-2xl font-bold text-white">Editar Tarefa</h2>
                                <button onClick={() => setEditingTask(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition cursor-pointer">&times;</button>
                            </div>
                            
                            <form onSubmit={handleEditSubmit} className="space-y-5 relative">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Título *</label>
                                    <input type="text" className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-cyan-500/50 text-slate-200 transition" value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} required />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Descrição</label>
                                    <textarea className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-cyan-500/50 h-24 resize-none text-slate-200 transition" value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} />
                                </div>
                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Categoria</label>
                                        <select className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-cyan-500/50 text-slate-200 transition appearance-none" value={editForm.category_id} onChange={e => setEditForm({...editForm, category_id: e.target.value})}>
                                            {categories.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Prioridade</label>
                                        <select className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 outline-none focus:border-cyan-500/50 text-slate-200 transition appearance-none" value={editForm.priority} onChange={e => setEditForm({...editForm, priority: e.target.value})}>
                                            <option value="baixo" className="bg-slate-900">Baixa</option>
                                            <option value="medio" className="bg-slate-900">Média</option>
                                            <option value="urgente" className="bg-slate-900">Urgente</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Tags</label>
                                    <div className="border border-white/10 rounded-xl p-2 flex flex-wrap gap-2 items-center bg-slate-950 min-h-[50px] focus-within:border-cyan-500/50 transition">
                                        {editForm.tags.map(tag => (
                                            <span key={tag} className="bg-white/10 text-slate-200 px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-white/5">
                                                {tag} <button type="button" onClick={() => setEditForm({...editForm, tags: editForm.tags.filter(t=>t!==tag)})} className="hover:text-rose-400">&times;</button>
                                            </span>
                                        ))}
                                        <input type="text" className="flex-1 bg-transparent outline-none text-sm p-1 placeholder-slate-600 text-slate-200" placeholder="Nova tag..." value={editTagInput} onChange={e => setEditTagInput(e.target.value)} onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ',') {
                                                e.preventDefault();
                                                const val = editTagInput.trim().replace(',', '');
                                                if (val && !editForm.tags.includes(val)) {
                                                    setEditForm({...editForm, tags: [...editForm.tags, val]});
                                                }
                                                setEditTagInput('');
                                            }
                                        }} />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-6">
                                    <button type="button" onClick={() => setEditingTask(null)} className="px-6 py-3 rounded-xl font-medium text-slate-300 hover:bg-white/5 transition border border-transparent hover:border-white/10">Cancelar</button>
                                    <button type="submit" className="px-6 py-3 bg-cyan-600 text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:bg-cyan-500 transition">Salvar Alterações</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default KanbanBoard;
