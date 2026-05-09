const fs = require('fs').promises;
const path = require('path');

const FICHIER = path.join(__dirname, 'notes.json');

async function lireNotes() {
  try {
    const data = await fs.readFile(FICHIER, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function sauvegarderNotes(notes) {
  await fs.writeFile(FICHIER, JSON.stringify(notes, null, 2));
}

async function ajouterNote(texte) {
  const notes = await lireNotes();
  const note = {
    id: notes.length + 1,
    texte,
    date: new Date().toISOString()
  };
  notes.push(note);
  await sauvegarderNotes(notes);
  console.log('Note ajoutée : ' + texte);
}

async function listerNotes() {
  const notes = await lireNotes();

  if (notes.length === 0) {
    console.log('Aucune note');
    return;
  }

  notes.forEach(note => {
    console.log(`#${note.id} — ${note.texte} (${note.date})`);
  });
}

async function supprimerNote(id) {
  const notes = await lireNotes();
  const notesFiltrees = notes.filter(note => note.id !== parseInt(id));

  if (notesFiltrees.length === notes.length) {
    console.log('Note introuvable');
    return;
  }

  await sauvegarderNotes(notesFiltrees);
  console.log('Note supprimée');
}

async function main() {
  const [commande, ...args] = process.argv.slice(2);

  switch (commande) {
    case 'add':
      await ajouterNote(args.join(' '));
      break;
    case 'list':
      await listerNotes();
      break;
    case 'delete':
      await supprimerNote(args[0]);
      break;
    default:
      console.log('Usage: node notes.js add <texte>');
      console.log('       node notes.js list');
      console.log('       node notes.js delete <id>');
  }
}

main().catch(console.error);
