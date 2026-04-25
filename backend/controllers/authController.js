const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database/database');

exports.register = async (req, res) => {
    const { name, email, password, avatar } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });

    const hash = await bcrypt.hash(password, 10);
    const defaultAvatar = avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name);

    db.run(
        `INSERT INTO users (name, email, password, avatar) VALUES (?, ?, ?, ?)`,
        [name, email, hash, defaultAvatar],
        function(err) {
            if (err) return res.status(400).json({ error: 'Email já cadastrado.' });
            
            const userId = this.lastID;

            // Cria categorias fixas (Trabalho, Pessoal, Estudos, Casa)
            const insertCat = db.prepare(`INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)`);
            insertCat.run(userId, 'Trabalho', '#3b82f6');
            insertCat.run(userId, 'Pessoal', '#8b5cf6');
            insertCat.run(userId, 'Estudos', '#10b981');
            insertCat.run(userId, 'Casa', '#ef4444');
            insertCat.finalize();

            return res.status(201).json({ message: 'Usuário cadastrado.' });
        }
    );
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    
    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err || !user) return res.status(400).json({ error: 'Credenciais inválidas.' });
        
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ error: 'Senhas inválida.' });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'super_secret_key', { expiresIn: '7d' });
        
        return res.json({
            user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar },
            token
        });
    });
};

exports.uploadAvatar = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const userId = req.userId; // Vem do authMiddleware

    db.run(
        `UPDATE users SET avatar = ? WHERE id = ?`,
        [avatarUrl, userId],
        function(err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar avatar.' });
            
            return res.json({ avatar: avatarUrl });
        }
    );
};
