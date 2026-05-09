const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript'
};

const serveur = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const chemin = url.pathname === '/' ? '/index.html' : url.pathname;
    const fichier = path.join(PUBLIC_DIR, chemin);
    const ext = path.extname(fichier);
    const contenu = await fs.readFile(fichier);

    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(contenu);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404</h1><p>Fichier introuvable</p>');
  }
});

serveur.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
