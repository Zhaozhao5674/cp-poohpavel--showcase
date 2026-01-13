const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// 确保上传目录存在
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
    fs.mkdirSync('uploads/videos');
    fs.mkdirSync('uploads/images');
}

// 文件上传配置
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.mimetype.startsWith('video/')) {
            cb(null, 'uploads/videos/');
        } else if (file.mimetype.startsWith('image/')) {
            cb(null, 'uploads/images/');
        }
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB限制
});

// 简单的内存数据库（生产环境请用真实数据库）
let videos = [];
let cps = [];
let updates = [];

// API路由
app.get('/api/videos', (req, res) => {
    res.json(videos);
});

app.get('/api/cps', (req, res) => {
    res.json(cps);
});

app.get('/api/updates', (req, res) => {
    res.json(updates);
});

// 文件上传接口
app.post('/api/upload/video', upload.single('video'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: '请选择文件' });
    }
    
    const videoData = {
        id: Date.now(),
        title: req.body.title || '未命名视频',
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/uploads/videos/${req.file.filename}`,
        size: req.file.size,
        uploadTime: new Date().toISOString(),
        cpId: req.body.cpId || null
    };
    
    videos.push(videoData);
    res.json({ 
        success: true, 
        message: '上传成功',
        video: videoData 
    });
});

// 添加CP信息
app.post('/api/cps', (req, res) => {
    const cpData = {
        id: Date.now(),
        ...req.body,
        createTime: new Date().toISOString()
    };
    
    cps.push(cpData);
    res.json({ success: true, cp: cpData });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`上传文件访问地址: http://localhost:${PORT}/uploads/`);
});