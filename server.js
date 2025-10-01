const express = require("express");
const path = require("path");
const pool = require('./flowdb');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 루트(/) URL 요청 시 실행
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'view.html'));
});

// DB 연결 테스트
app.get('/test-db', async(req, res) => {
  try {
    const result = await pool.query('SELECT * FROM file_extension');
    console.log(result.rows);
    res.json(result.rows);
  } catch(err) {
    console.error(err);
    res.status(500).send('DB 조회 오류');
  }
}) 

// 서버 실행
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
