# 🎯 EventSync AI - Backend

Backend REST API para o sistema de gerenciamento de eventos EventSync AI.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **SQLite** - Banco de dados
- **JWT** - Autenticação
- **bcryptjs** - Hash de senhas

## 📁 Estrutura

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Configuração do SQLite
│   ├── middleware/
│   │   └── auth.js              # Middleware de autenticação
│   ├── controllers/
│   │   ├── authController.js    # Lógica de auth
│   │   ├── eventController.js   # Lógica de eventos
│   │   └── registrationController.js  # Lógica de inscrições
│   ├── routes/
│   │   ├── auth.js              # Rotas de auth
│   │   ├── events.js            # Rotas de eventos
│   │   └── registrations.js     # Rotas de inscrições
│   └── utils/
│       └── jwt.js               # Utilitários JWT
├── server.js                     # Servidor principal
├── seed.js                       # Popula banco com dados
├── .env                          # Variáveis de ambiente
└── package.json
```

## 🔧 Instalação

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

O arquivo `.env` já está configurado com valores padrão:

```env
PORT=3000
JWT_SECRET=seu_secret_super_seguro_aqui_12345
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Popular banco de dados

```bash
npm run seed
```

Isso criará:
- 5 usuários de teste
- 6 eventos de exemplo
- Algumas inscrições

### 4. Iniciar servidor

```bash
npm start
```

Ou em modo desenvolvimento (com auto-reload):

```bash
npm run dev
```

O servidor rodará em: **http://localhost:3000**

## 🔑 Credenciais de Teste

**Organizador:**
- Email: `admin@test.com`
- Senha: `123456`

**Usuário comum:**
- Email: `maria@test.com`
- Senha: `123456`

## 📡 Endpoints da API

### 🔐 Autenticação

#### Registrar usuário
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Seu Nome",
  "email": "seu@email.com",
  "password": "senha123",
  "city": "Teresina",
  "role": "user"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@test.com",
  "password": "123456"
}
```

Retorna:
```json
{
  "success": true,
  "data": {
    "user": {...},
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Buscar perfil
```http
GET /api/auth/profile
Authorization: Bearer SEU_TOKEN_AQUI
```

---

### 📅 Eventos

#### Listar eventos (público)
```http
GET /api/events
GET /api/events?type=free
GET /api/events?search=react
```

#### Detalhes do evento (público)
```http
GET /api/events/:id
```

#### Criar evento (autenticado)
```http
POST /api/events
Authorization: Bearer SEU_TOKEN
Content-Type: application/json

{
  "title": "Meu Evento",
  "description_short": "Descrição curta",
  "description_full": "Descrição completa do evento...",
  "location_address": "IFPI - Sala 101",
  "date_start": "2024-12-25 14:00:00",
  "date_end": "2024-12-25 18:00:00",
  "price": 0,
  "type": "free",
  "requires_approval": false,
  "max_registrations": 50,
  "checkins_allowed": 1,
  "status": "published",
  "workload_hours": 4
}
```

#### Atualizar evento (autenticado)
```http
PUT /api/events/:id
Authorization: Bearer SEU_TOKEN
Content-Type: application/json

{
  "title": "Novo Título",
  "status": "published"
}
```

#### Meus eventos (organizador)
```http
GET /api/events/my-events
Authorization: Bearer SEU_TOKEN
```

#### Deletar evento (organizador)
```http
DELETE /api/events/:id
Authorization: Bearer SEU_TOKEN
```

---

### 📝 Inscrições

#### Inscrever-se em evento
```http
POST /api/registrations/events/:eventId
Authorization: Bearer SEU_TOKEN
```

#### Minhas inscrições
```http
GET /api/registrations/my-registrations
Authorization: Bearer SEU_TOKEN
```

#### Detalhes da inscrição (cartão virtual)
```http
GET /api/registrations/:id
Authorization: Bearer SEU_TOKEN
```

#### Listar inscrições do evento (organizador)
```http
GET /api/registrations/events/:eventId/list
GET /api/registrations/events/:eventId/list?status=pending
Authorization: Bearer SEU_TOKEN
```

#### Aprovar inscrição (organizador)
```http
PUT /api/registrations/:id/approve
Authorization: Bearer SEU_TOKEN
```

#### Recusar inscrição (organizador)
```http
PUT /api/registrations/:id/reject
Authorization: Bearer SEU_TOKEN
```

#### Fazer check-in (organizador)
```http
POST /api/registrations/:registrationId/checkin
Authorization: Bearer SEU_TOKEN
```

---

## 🗄️ Estrutura do Banco

### Tabela: users
- id, name, email, password, city, role, rating, created_at

### Tabela: events
- id, organizer_id, title, description_short, description_full, location_address, location_url, date_start, date_end, price, type, requires_approval, max_registrations, checkins_allowed, status, banner_url, workload_hours, created_at

### Tabela: registrations
- id, event_id, user_id, status, payment_timestamp, checkins_done, certificate_issued, created_at

### Tabela: checkin_records
- id, registration_id, timestamp, method

---

## 🧪 Testando a API

### Usando cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"123456"}'

# Listar eventos
curl http://localhost:3000/api/events

# Criar evento (substitua TOKEN)
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"title":"Teste","date_start":"2024-12-25 14:00:00"}'
```

### Usando Postman/Insomnia

1. Importe a coleção ou crie requests manualmente
2. Faça login para obter o token
3. Use o token no header `Authorization: Bearer TOKEN`

---

## 📝 Status de Resposta

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Sem permissão
- `404` - Não encontrado
- `500` - Erro no servidor

---

## 🐛 Troubleshooting

### Erro "EADDRINUSE"
A porta 3000 já está em uso. Mude a porta no `.env` ou mate o processo:
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Banco de dados corrompido
Delete o arquivo `database.sqlite` e rode o seed novamente:
```bash
rm database.sqlite
npm run seed
```

---

## 📚 Próximos Passos

- [ ] Implementar notificações por email
- [ ] Adicionar paginação na listagem
- [ ] Implementar sistema de amizades
- [ ] Adicionar geração de certificados PDF
- [ ] Integração com gateway de pagamento PIX
- [ ] Upload de imagens (banner do evento)
- [ ] Sistema de avaliações

---

## 🤝 Contribuindo

Este é um projeto acadêmico. Sugestões e melhorias são bem-vindas!

---

## 📄 Licença

MIT

---

**Desenvolvido para o curso de ADS - IFPI**