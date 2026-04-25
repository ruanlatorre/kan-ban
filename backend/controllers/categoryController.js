const db = require('../database/database');

exports.getCategories = (req, res) => {
    db.all(`SELECT * FROM categories WHERE user_id = ?`, [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar categorias.' });
        return res.json(rows);
    });
};

exports.createCategory = (req, res) => {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Nome da categoria é obrigatório.' });

    db.run(`INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)`, 
    [req.userId, name, color || '#cccccc'], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao criar categoria.' });
        db.get(`SELECT * FROM categories WHERE id = ?`, [this.lastID], (err, category) => {
            return res.status(201).json(category);
        });
    });
};
