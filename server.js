const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav"
};

function resolveFilePath(urlPath) {
    const cleanRel = urlPath.replace(/^\/+/, "");

    const publicCandidate = path.join(PUBLIC_DIR, cleanRel);
    if (publicCandidate.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(publicCandidate)) {
        return publicCandidate;
    }

    const rootCandidate = path.join(__dirname, cleanRel);
    if (rootCandidate.startsWith(__dirname + path.sep) && fs.existsSync(rootCandidate)) {
        return rootCandidate;
    }

    return null;
}

const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

    if (urlPath === "/") {
        urlPath = "/porto.html";
    }

    const filePath = resolveFilePath(urlPath);
    if (!filePath) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("File tidak ditemukan");
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            return res.end("File tidak ditemukan");
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = mimeTypes[ext] || "application/octet-stream";

        res.writeHead(200, {
            "Content-Type": contentType,
            "Accept-Ranges": "bytes"
        });

        fs.createReadStream(filePath).pipe(res);
    });
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`Server berjalan: http://localhost:${PORT}`);
    });
}

module.exports = server;