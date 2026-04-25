require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authController = require('./controllers/authController');
const taskController = require('./controllers/taskController');
const categoryController = require('./controllers/categoryController');
const analyticsController = require('./controllers/analyticsController');
const authMiddleware = require('./middlewares/authMiddleware');

const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ storage });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// === Rotas da API ===
app.post('/api/register', authController.register);
app.post('/api/login', authController.login);

app.get('/api/tasks', authMiddleware, taskController.getTasks);
app.post('/api/tasks', authMiddleware, taskController.createTask);
app.put('/api/tasks/:id/status', authMiddleware, taskController.updateTaskStatus);
app.put('/api/tasks/:id', authMiddleware, taskController.updateTask);
app.delete('/api/tasks/:id', authMiddleware, taskController.deleteTask);

app.get('/api/categories', authMiddleware, categoryController.getCategories);
app.post('/api/categories', authMiddleware, categoryController.createCategory);

app.get('/api/analytics', authMiddleware, analyticsController.getDashboardData);

app.post('/api/users/avatar', authMiddleware, upload.single('avatar'), authController.uploadAvatar);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve pasta estática do frontend para produção (quando buildado)
const frontendDist = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDist));
app.use((req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
