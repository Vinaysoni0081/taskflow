const mysql = require('mysql2');

const db = mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',          // your MySQL username
  password: 'vinaysoni0081',          // your MySQL password
  database: 'taskflow'   // database name
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    process.exit(1);
  }
  console.log('MySQL connected');
});

module.exports = db;