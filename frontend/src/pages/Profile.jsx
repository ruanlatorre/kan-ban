import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api';

const Profile = () => {
    const { user, logout, updateUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [uploading, setUploading] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        setUploading(true);
        try {
            const res = await api.post('/users/avatar', formData);
            updateUser({ avatar: res.data.avatar });
        } catch (error) {
            console.error('Erro ao enviar avatar:', error);
            alert('Não foi possível alterar a foto de perfil.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-10 lg:p-12 flex flex-col justify-center items-center relative overflow-hidden">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 blur-3xl rounded-full pointer-events-none"></div>
                <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 blur-3xl rounded-full pointer-events-none"></div>
                
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-3xl shadow-2xl max-w-sm w-full text-center relative z-10">
                    <label className="cursor-pointer relative inline-block group">
                        <img 
                            src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}`} 
                            alt="Profile Avatar" 
                            className={`w-24 h-24 rounded-full mx-auto mb-6 border-4 border-white/10 shadow-lg object-cover transition duration-300 ${uploading ? 'opacity-50' : 'group-hover:opacity-75'}`}
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pb-6">
                            <span className="text-white text-xs font-semibold bg-black/50 px-2 py-1 rounded">Mudar Foto</span>
                        </div>
                        <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={handleAvatarChange} />
                    </label>
                    
                    <h2 className="text-2xl font-bold text-white mb-2">{user?.name || 'Usuário'}</h2>
                    <p className="text-slate-400 mb-8">{user?.email}</p>

                    <button 
                        onClick={handleLogout} 
                        className="w-full bg-rose-500/10 border border-rose-500/20 text-rose-400 px-6 py-3 rounded-xl font-semibold hover:bg-rose-500/20 hover:text-rose-300 transition"
                    >
                        Sair da Conta
                    </button>
                </div>
            </main>
        </div>
    );
};

export default Profile;
