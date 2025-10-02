const express = require("express");
const path = require("path");
const pool = require('./flowdb');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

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

// DB
app.post('/save-extension', async(req, res) => {
  try {
     const { extension } = req.body;
     await pool.query("INSERT INTO file_extension (extension_value) VALUES ($1)", [extension]);
     res.json({ success: true, message: `${extension} 저장 완료`});
  } catch(err) {
    console.error(err);
    res.status(500).json({ success: false, message: "DB 저장 실패" });
  }
});

app.post('/delete-extension', async(req, res) => {
  try {
    const { extension } = req.body;
    const test = await pool.query("DELETE FROM file_extension WHERE extension_value=$1", [extension]);
    console.log(test);
    res.json({ success: true, message: `${extension} 삭제 완료` });
  } catch(err) {
    console.error(err);
    res.status(500).json({ success: false, message: "DB 삭제 실패" });
  }
})

// 서버에 저장된 확장자 불러오는 API
// 역순으로 해줌
app.get('/get-extensions', async(req, res) => {
  try {
    const result = await pool.query("SELECT extension_value FROM file_extension ORDER BY id DESC");
    const extensions = result.rows.map(row => row.extension_value);
    res.json({ success: true, extensions });
  } catch(err) {
    console.log(err);
    res.status(500).json({ success: false, message: "/get-extensions API 확인 요망"});
  }
})

// 서버 실행
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});