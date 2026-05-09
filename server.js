const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const PORT = 3000;
const FICHIER = path.join(__dirname, 'notes.json');

async function lireNotes() {
  try {
    const data = await fs.readFile(FICHIER, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function sauvegarderNotes(notes) {
  await fs.writeFile(FICHIER, JSON.stringify(notes, null, 2));
}

function lireBody(req) {
  return new Promise((resolve) => {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => resolve(JSON.parse(body || '{}')));
  });
}

const serveur = http.createServer(async (req, res) => {
  const { method, url } = req;

  const repondre = (code, data) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data, null, 2));
  };

  try {
    if (method === 'GET' && url === '/') {
      return repondre(200, { message: 'API Notes', version: '1.0' });
    }

    if (method === 'GET' && url === '/notes') {
      const notes = await lireNotes();
      return repondre(200, notes);
    }

    if (method === 'POST' && url === '/notes') {
      const body = await lireBody(req);

      if (!body.texte) {
        return repondre(400, { erreur: 'Le champ texte est obligatoire' });
      }

      const notes = await lireNotes();
      const note = {
        id: notes.length + 1,
        texte: body.texte,
        date: new Date().toISOString()
      };

      notes.push(note);
      await sauvegarderNotes(notes);
      return repondre(201, note);
    }

    if (method === 'GET' && url === '/heure') {
      return repondre(200, { heure: new Date().toLocaleTimeString('fr-FR') });
    }

    repondre(404, { erreur: 'Route non trouvée' });
  } catch (err) {
    repondre(500, { erreur: err.message });
  }
});

serveur.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
