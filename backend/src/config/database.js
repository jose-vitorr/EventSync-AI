const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Caminho do banco de dados
const DB_PATH = path.join(__dirname, '../../database.sqlite');

// Criar conexão com o banco
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Erro ao conectar ao banco:', err.message);
  } else {
    console.log('✅ Conectado ao banco SQLite');
  }
});

// Criar tabelas
const initDatabase = () => {
  db.serialize(() => {
    // Tabela de usuários
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        city TEXT,
        role TEXT DEFAULT 'user',
        rating REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de eventos
    db.run(`
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        organizer_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description_short TEXT,
        description_full TEXT,
        location_address TEXT,
        location_url TEXT,
        date_start DATETIME NOT NULL,
        date_end DATETIME,
        price REAL DEFAULT 0,
        type TEXT DEFAULT 'free',
        requires_approval INTEGER DEFAULT 0,
        max_registrations INTEGER,
        checkins_allowed INTEGER DEFAULT 1,
        status TEXT DEFAULT 'published',
        banner_url TEXT,
        workload_hours INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (organizer_id) REFERENCES users(id)
      )
    `);

    // Tabela de inscrições
    db.run(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        payment_timestamp DATETIME,
        checkins_done INTEGER DEFAULT 0,
        certificate_issued INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        UNIQUE(event_id, user_id)
      )
    `);

    // Tabela de check-ins
    db.run(`
      CREATE TABLE IF NOT EXISTS checkin_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        registration_id INTEGER NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        method TEXT DEFAULT 'manual',
        FOREIGN KEY (registration_id) REFERENCES registrations(id)
      )
    `);

    console.log('✅ Tabelas criadas/verificadas com sucesso');
  });
};

// Inicializar banco ao importar
initDatabase();

module.exports = db;