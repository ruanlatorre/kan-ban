const db = require('../database/database');

// Função auxiliar para resolver transações em promessa para inserção de Tags
const findOrCreateTag = (userId, tagName) => {
    return new Promise((resolve, reject) => {
        const name = tagName.trim().toLowerCase();
        db.get(`SELECT id FROM tags WHERE user_id = ? AND name = ?`, [userId, name], (err, row) => {
            if (row) resolve(row.id);
            else {
                db.run(`INSERT INTO tags (user_id, name) VALUES (?, ?)`, [userId, name], function (err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                });
            }
        });
    });
};

exports.getTasks = (req, res) => {
    const userId = req.userId;
    // Utilizamos GROUP_CONCAT para agregar as names das tags de cada tarefa
    db.all(`
        SELECT tasks.*, 
               categories.name as category_name, 
               categories.color as category_color,
               (SELECT GROUP_CONCAT(tags.name) 
                FROM task_tags 
                JOIN tags ON tags.id = task_tags.tag_id 
                WHERE task_tags.task_id = tasks.id) as tags
        FROM tasks 
        LEFT JOIN categories ON tasks.category_id = categories.id 
        WHERE tasks.user_id = ?
    `, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar tarefas.' });
        
        const formatData = rows.map(r => ({
            ...r,
            tags: r.tags ? r.tags.split(',') : []
        }));

        return res.json(formatData);
    });
};

exports.createTask = async (req, res) => {
    const { title, description, deadline, priority, category_id, status, tags } = req.body;
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });

    db.run(
        `INSERT INTO tasks (user_id, category_id, title, description, deadline, priority, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.userId, category_id, title, description, deadline, priority || 'medio', status || 'todo'],
        async function (err) {
            if (err) return res.status(500).json({ error: 'Erro ao criar tarefa.' });
            const taskId = this.lastID;

            // Se tivermos tags (array de strings) no req, insere elas dinamicamente e atrela à task:
            if (tags && Array.isArray(tags)) {
                try {
                    for (const tagName of tags) {
                        if (tagName) {
                            const tagId = await findOrCreateTag(req.userId, tagName);
                            db.run(`INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)`, [taskId, tagId]);
                        }
                    }
                } catch (tagErr) {
                    console.error("Erro vinculando tags:", tagErr);
                }
            }
            return res.status(201).json({ id: taskId, title });
        }
    );
};

exports.updateTaskStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.run(`UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
        [status, id, req.userId], function(err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar.' });
            return res.json({ message: 'Status atualizado.' });
        });
};

exports.deleteTask = (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [id, req.userId], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao deletar.' });
        return res.json({ success: true });
    });
};

exports.updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, description, deadline, priority, category_id, tags } = req.body;
    
    // Validação Segura de Back-end
    if (!title || title.trim() === '') return res.status(400).json({ error: 'Título é obrigatório.' });

    db.run(
        `UPDATE tasks SET category_id = ?, title = ?, description = ?, deadline = ?, priority = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
        [category_id, title, description, deadline, priority || 'medio', id, req.userId],
        async function (err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar tarefa.' });

            // Re-vincular Tags
            db.run(`DELETE FROM task_tags WHERE task_id = ?`, [id], async (delErr) => {
                if (tags && Array.isArray(tags)) {
                    for (const tagName of tags) {
                        if (tagName) {
                            try {
                                const tagId = await findOrCreateTag(req.userId, tagName);
                                db.run(`INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)`, [id, tagId]);
                            } catch (e) {
                                console.error(e);
                            }
                        }
                    }
                }
                return res.json({ message: 'Tarefa completamente atualizada.' });
            });
        }
    );
};
