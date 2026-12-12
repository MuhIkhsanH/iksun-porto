const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const CANDIDATE_DIRS = [
    path.join(__dirname, "public"),
    path.join(process.cwd(), "public"),
    __dirname,
    process.cwd()
];

const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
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

    for (const baseDir of CANDIDATE_DIRS) {
        const resolvedBase = path.resolve(baseDir);
        const candidate = path.resolve(resolvedBase, cleanRel);

        if (
            (candidate === resolvedBase || candidate.startsWith(resolvedBase + path.sep)) &&
            fs.existsSync(candidate)
        ) {
            return candidate;
        }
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