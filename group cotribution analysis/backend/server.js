const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());


app.post('/add-employee', (req, res) => {
    const { employee_id, name } = req.body;
    db.query("INSERT INTO employees (employee_id, name) VALUES (?, ?)", [employee_id, name], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Added" });
    });
});

app.post('/add-task', (req, res) => {
    const { employee_id, task_name } = req.body;
    db.query("INSERT INTO tasks (employee_id, task_name) VALUES (?, ?)", [employee_id, task_name], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Task Assigned" });
    });
});

app.get('/leaderboard', (req, res) => {
    const q = `
        SELECT e.employee_id, e.name, 
        CAST(COUNT(CASE WHEN t.status = 'completed' THEN 1 END) AS UNSIGNED) as tasks_completed,
        CAST(SUM(IFNULL(t.time_spent, 0)) AS UNSIGNED) as time_spent
        FROM employees e
        LEFT JOIN tasks t ON e.employee_id = t.employee_id
        GROUP BY e.employee_id`;

    db.query(q, async (err, results) => {
        if (err) return res.status(500).json(err);
        try {
            const aiRes = await axios.post('http://localhost:5001/analyze', results);
            res.json(aiRes.data);
        } catch (e) {
            res.status(503).json({ error: "AI Service Offline" });
        }
    });
});



app.get('/tasks/:id', (req, res) => {
    const employee_id = req.params.id;
    const q = "SELECT * FROM tasks WHERE employee_id = ?";
    
    db.query(q, [employee_id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});


app.put('/complete-task/:id', (req, res) => {
    const taskId = req.params.id;
    const q = `
        UPDATE tasks 
        SET status = 'completed', 
            end_time = NOW(), 
            time_spent = TIMESTAMPDIFF(MINUTE, start_time, NOW()) 
        WHERE id = ?`;
        
    db.query(q, [taskId], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Task completed successfully" });
    });
});

app.listen(3000, () => console.log("🚀 Node Server on http://localhost:3000"));