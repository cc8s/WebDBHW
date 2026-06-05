const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'webdb2026',
  multipleStatements: true
});

db.connect((error) => {
  if (error) {
    console.error('MySQL 연결 실패:', error);
    return;
  }
  console.log('MySQL 연결 성공');
});

module.exports = db;