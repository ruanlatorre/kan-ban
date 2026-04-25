const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const schemaPath = path.resolve(__dirname, '../models/schema.sql');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao conectar ao SQLite:', err);
    } else {
        console.log('Conectado ao SQLite local.');
        
        // Inicializar schema se necessário
        const schema = fs.readFileSync(schemaPath, 'utf-8');
        db.exec(schema, (err) => {
            if (err) {
                console.error('Erro ao criar schema:', err);
            } else {
                console.log('Tabelas SQLite verificadas.');
            }
        });
    }
});

module.exports = db;
