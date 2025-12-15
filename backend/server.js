require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Importar rotas
const authRoutes = require('./src/routes/auth');
const eventRoutes = require('./src/routes/events');
const registrationRoutes = require('./src/routes/registrations');

// Inicializar app
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de requisições
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Rota de teste
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'EventSync API está funcionando!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      events: '/api/events',
      registrations: '/api/registrations'
    }
  });
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);

// Rota 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint não encontrado'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║     🚀 EventSync API Rodando         ║
║                                       ║
║     Porta: ${PORT}                    ║
║     URL: http://localhost:${PORT}     ║
║                                       ║
║     Endpoints:                        ║
║     • POST /api/auth/register         ║
║     • POST /api/auth/login            ║
║     • GET  /api/events                ║
║     • GET  /api/events/:id            ║
║     • POST /api/events                ║
║                                       ║
╚═══════════════════════════════════════╝
  `);
});