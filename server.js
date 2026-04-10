const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Import các module tự tạo
const appEmitter = require('./events/AppEmitter');
const UpperCaseTransform = require('./streams/TextTransform');

const PORT = 3005;

// Lắng nghe sự kiện log từ Emitter
appEmitter.on('log', (msg) => {
    console.log(msg);
    fs.appendFileSync(path.join(__dirname, 'data', 'log.txt'), msg + '\n');
});

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    appEmitter.logStatus(`Truy cập: ${pathname}`);

    // 1. TRANG CHỦ (/)
    if (pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
            <h1>NodeJS Learning Hub</h1>
            <nav>
                <a href="/events">Events</a> | 
                <a href="/request">Request</a> | 
                <a href="/streams">Streams</a> | 
                <a href="/image">Xem ảnh</a>
            </nav>
        `);
    }

    // 2. TRANG EVENTS (/events)
    else if (pathname === '/events') {
        appEmitter.emit('log', 'Sự kiện on() đã được kích hoạt!');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h2>Kiểm tra Terminal để xem Log từ EventEmitter!</h2><a href="/">Về trang chủ</a>');
    }

    // 3. TRANG REQUEST (/request)
    else if (pathname === '/request') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            url: req.url,
            method: req.method,
            headers: req.headers
        }, null, 2));
    }

    // 4. TRANG STREAMS (/streams)
    else if (pathname === '/streams') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.write('<h2>Demo Readable & Transform Stream</h2>');
        
        const filePath = path.join(__dirname, 'data', 'story.txt');
        if (!fs.existsSync(filePath)) {
            res.end('Lỗi: File data/story.txt không tồn tại!');
            return;
        }

        const reader = fs.createReadStream(filePath);
        const transformer = new UpperCaseTransform();

        res.write('<b>Dữ liệu gốc:</b><br>');
        reader.pipe(res, { end: false });

        reader.on('end', () => {
            res.write('<br><br><b>Dữ liệu sau khi qua Transform (In hoa):</b><br>');
            fs.createReadStream(filePath).pipe(transformer).pipe(res);
        });
    }

    // 5. ENDPOINT IMAGE (/image)
    else if (pathname === '/image') {
        const imgPath = path.join(__dirname, 'public', 'images', 'anh.jpg');
        if (fs.existsSync(imgPath)) {
            res.writeHead(200, { 'Content-Type': 'image/jpeg' });
            fs.createReadStream(imgPath).pipe(res);
        } else {
            res.end('Chưa có file public/images/anh.jpg');
        }
    }

    else {
        res.writeHead(404);
        res.end('404 Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Server chạy thành công tại: http://localhost:${PORT}`);
});