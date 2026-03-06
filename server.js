const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const CALLBACKS_FILE = path.join(__dirname, 'callbacks.json');

// Soporte hasta 10MB según la documentación
app.use(bodyParser.json({ limit: '10mb' }));

// Servir el dashboard estático
app.use(express.static(path.join(__dirname, 'public')));

// Inicializar el archivo JSON si no existe
if (!fs.existsSync(CALLBACKS_FILE)) {
  fs.writeFileSync(CALLBACKS_FILE, JSON.stringify([], null, 2));
  console.log('📁 Archivo callbacks.json creado.');
}

// ─────────────────────────────────────────────
// POST /callback — Recibe el callback de Landing
// ─────────────────────────────────────────────
app.post('/callback', (req, res) => {
  const data = req.body;

  if (!data || Object.keys(data).length === 0) {
    console.warn('⚠️  Callback recibido vacío o sin cuerpo.');
    return res.status(400).json({ error: 'Body vacío o inválido.' });
  }

  const transactionId = data.transactionId || 'N/A';
  const dni = data.dni || 'N/A';
  const customerId = data.clientData?.customerId || 'N/A';
  const receivedAt = new Date().toISOString();

  console.log('\n──────────────────────────────────────────────');
  console.log(`📥  Callback recibido: ${receivedAt}`);
  console.log(`   transactionId : ${transactionId}`);
  console.log(`   DNI           : ${dni}`);
  console.log(`   customerId    : ${customerId}`);
  console.log('──────────────────────────────────────────────');

  // Leer, agregar y guardar en callbacks.json
  try {
    const existing = JSON.parse(fs.readFileSync(CALLBACKS_FILE, 'utf8'));
    existing.push({ receivedAt, ...data });
    fs.writeFileSync(CALLBACKS_FILE, JSON.stringify(existing, null, 2));
    console.log(`✅  Guardado en callbacks.json (total: ${existing.length})`);
  } catch (err) {
    console.error('❌  Error al guardar en JSON:', err.message);
    return res.status(500).json({ error: 'Error interno al guardar el callback.' });
  }

  res.status(200).json({ success: true, message: 'Callback recibido correctamente.' });
});

// ─────────────────────────────────────────────
// GET /callbacks — Lista todos los callbacks guardados
// ─────────────────────────────────────────────
app.get('/callbacks', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(CALLBACKS_FILE, 'utf8'));
    res.json({ total: data.length, callbacks: data });
  } catch (err) {
    res.status(500).json({ error: 'Error al leer callbacks.json' });
  }
});

// ─────────────────────────────────────────────
// GET /callbacks/:transactionId — Busca uno específico
// ─────────────────────────────────────────────
app.get('/callbacks/:transactionId', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(CALLBACKS_FILE, 'utf8'));
    const found = data.find(c => c.transactionId === req.params.transactionId);
    if (!found) return res.status(404).json({ error: 'No encontrado.' });
    res.json(found);
  } catch (err) {
    res.status(500).json({ error: 'Error al leer callbacks.json' });
  }
});

// ─────────────────────────────────────────────
// DELETE /callbacks — Limpia todos los callbacks
// ─────────────────────────────────────────────
app.delete('/callbacks', (req, res) => {
  fs.writeFileSync(CALLBACKS_FILE, JSON.stringify([], null, 2));
  console.log('🗑️   callbacks.json limpiado.');
  res.json({ success: true, message: 'Callbacks eliminados.' });
});

app.listen(PORT, () => {
  console.log('\n🚀  Servidor corriendo en http://localhost:' + PORT);
  console.log('   POST /callback                    → Recibe callbacks de Landing');
  console.log('   GET  /callbacks                   → Lista todos los guardados');
  console.log('   GET  /callbacks/:transactionId    → Busca por transactionId');
  console.log('   DELETE /callbacks                 → Limpia el archivo JSON\n');
});