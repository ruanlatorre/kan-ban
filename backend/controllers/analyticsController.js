const db = require('../database/database');

exports.getDashboardData = (req, res) => {
    const userId = req.userId;
    
    const data = {
        totalTasks: 0,
        doneToday: 0,
        overdue: 0,
        chartData: [],
        upcomingTasks: [] // Lista de próximas a vencer para o Workspace Principal
    };

    db.serialize(() => {
        // 1. Total de tarefas ativas
        db.get(`SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status != 'done'`, [userId], (err, row) => {
            if (row) data.totalTasks = row.count;
        });

        // 2. Concluídas hoje
        db.get(`SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'done' AND date(updated_at) = date('now')`, [userId], (err, row) => {
            if (row) data.doneToday = row.count;
        });

        // 3. Atrasadas
        db.get(`SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status != 'done' AND date(deadline) < date('now')`, [userId], (err, row) => {
            if (row) data.overdue = row.count;
        });

        // 4. Próximas a Vencer (Até 5 tarefas ativas, oredenadas pelo limite de expiração)
        db.all(`
            SELECT t.id, t.title, t.priority, t.deadline, c.name as category_name, c.color as category_color 
            FROM tasks t
            LEFT JOIN categories c ON t.category_id = c.id
            WHERE t.user_id = ? AND t.status != 'done' 
            ORDER BY t.deadline ASC NULLS LAST 
            LIMIT 5
        `, [userId], (err, rows) => {
            if (rows) data.upcomingTasks = rows;
            
            // 5. Chart Data (Últimos 7 dias)
            db.all(
                `SELECT date(updated_at) as date, COUNT(*) as amount 
                 FROM tasks 
                 WHERE user_id = ? AND status = 'done' AND date(updated_at) >= date('now', '-7 days')
                 GROUP BY date(updated_at)`, 
                 [userId], 
                 (chartErr, chartRows) => {
                    if (chartRows) {
                        data.chartData = chartRows.map(r => ({ name: r.date, Concluidas: r.amount }));
                    }
                    res.json(data);
                }
            );
        });
    });
};
