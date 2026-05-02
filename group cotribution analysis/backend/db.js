const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Root@123', 
    database: 'ai_contribution'
});

db.connect(err => {
    if (err) {
        console.error(" MySQL Connection Failed:", err.message);
        process.exit(1);
    }
    console.log(" MySQL Connected");
});

module.exports = db;