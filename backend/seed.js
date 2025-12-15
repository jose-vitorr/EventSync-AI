require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./src/config/database');

console.log('🌱 Iniciando seed do banco de dados...\n');

// Aguardar banco inicializar
setTimeout(async () => {
  try {
    // Hash da senha padrão
    const passwordHash = await bcrypt.hash('123456', 10);

    // Limpar dados existentes
    console.log('🗑️  Limpando dados existentes...');
    db.run('DELETE FROM checkin_records');
    db.run('DELETE FROM registrations');
    db.run('DELETE FROM events');
    db.run('DELETE FROM users');

    // Criar usuários
    console.log('👥 Criando usuários...');
    
    const users = [
      { name: 'Admin Teste', email: 'admin@test.com', password: passwordHash, city: 'Teresina', role: 'organizer' },
      { name: 'João Silva', email: 'joao@test.com', password: passwordHash, city: 'Teresina', role: 'organizer' },
      { name: 'Maria Santos', email: 'maria@test.com', password: passwordHash, city: 'Parnaíba', role: 'user' },
      { name: 'Pedro Oliveira', email: 'pedro@test.com', password: passwordHash, city: 'Teresina', role: 'user' },
      { name: 'Ana Costa', email: 'ana@test.com', password: passwordHash, city: 'Picos', role: 'user' }
    ];

    const insertUser = (user) => {
      return new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (name, email, password, city, role, rating) VALUES (?, ?, ?, ?, ?, ?)',
          [user.name, user.email, user.password, user.city, user.role, Math.random() * 2 + 3],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
    };

    const userIds = [];
    for (const user of users) {
      const id = await insertUser(user);
      userIds.push(id);
      console.log(`   ✓ ${user.name} (${user.email})`);
    }

    // Criar eventos
    console.log('\n📅 Criando eventos...');
    
    const events = [
      {
        organizer_id: userIds[0],
        title: 'Workshop de React Avançado',
        description_short: 'Aprenda técnicas avançadas de React e Next.js',
        description_full: 'Um workshop completo sobre React moderno, incluindo hooks avançados, Context API, performance optimization e Next.js 13+. Ideal para desenvolvedores que já têm experiência básica com React.',
        location_address: 'IFPI Campus Teresina Central - Sala B3-18',
        date_start: '2024-12-20 14:00:00',
        date_end: '2024-12-20 18:00:00',
        price: 0,
        type: 'free',
        requires_approval: 0,
        max_registrations: 30,
        checkins_allowed: 1,
        status: 'published',
        workload_hours: 4
      },
      {
        organizer_id: userIds[1],
        title: 'Hackathon de IA 2024',
        description_short: '48 horas de desenvolvimento com foco em Inteligência Artificial',
        description_full: 'Participe do maior hackathon de IA do Piauí! 48 horas ininterruptas de desenvolvimento, mentorias com especialistas, prêmios incríveis e networking com empresas de tecnologia.',
        location_address: 'Centro de Inovação Tech Park',
        date_start: '2025-01-15 08:00:00',
        date_end: '2025-01-17 20:00:00',
        price: 50,
        type: 'paid',
        requires_approval: 1,
        max_registrations: 100,
        checkins_allowed: 3,
        status: 'published',
        workload_hours: 48
      },
      {
        organizer_id: userIds[0],
        title: 'Meetup DevOps Teresina',
        description_short: 'Encontro mensal da comunidade DevOps',
        description_full: 'Discussões sobre práticas de DevOps, CI/CD, containers, Kubernetes, cloud computing e automação. Networking com profissionais da área.',
        location_address: 'Coworking Tech Hub - Centro',
        date_start: '2024-12-25 19:00:00',
        date_end: '2024-12-25 22:00:00',
        price: 0,
        type: 'free',
        requires_approval: 0,
        max_registrations: 50,
        checkins_allowed: 1,
        status: 'published',
        workload_hours: 3
      },
      {
        organizer_id: userIds[1],
        title: 'Curso Intensivo de Python',
        description_short: 'Do básico ao avançado em 5 dias',
        description_full: 'Curso completo de Python cobrindo desde fundamentos até tópicos avançados como POO, APIs REST, web scraping e introdução a machine learning. Certificado de conclusão incluído.',
        location_address: 'Online via Zoom',
        location_url: 'https://zoom.us/j/exemplo',
        date_start: '2025-02-01 14:00:00',
        date_end: '2025-02-05 18:00:00',
        price: 150,
        type: 'paid',
        requires_approval: 1,
        max_registrations: 40,
        checkins_allowed: 5,
        status: 'published',
        workload_hours: 20
      },
      {
        organizer_id: userIds[0],
        title: 'Palestra: Carreira em Tech',
        description_short: 'Dicas e insights para construir uma carreira sólida em tecnologia',
        description_full: 'Palestrante convidado: profissional com 15 anos de experiência no mercado tech. Tópicos: como se destacar, portfolio, networking, entrevistas técnicas e crescimento profissional.',
        location_address: 'Auditório IFPI',
        date_start: '2024-12-18 18:00:00',
        date_end: '2024-12-18 20:00:00',
        price: 0,
        type: 'free',
        requires_approval: 0,
        max_registrations: 150,
        checkins_allowed: 1,
        status: 'published',
        workload_hours: 2
      },
      {
        organizer_id: userIds[1],
        title: 'Game Jam Weekend',
        description_short: 'Crie um jogo em 48 horas!',
        description_full: 'Desafio de desenvolvimento de jogos em equipe. Tema será revelado no início. Prêmios para os 3 melhores jogos. Todas as engines e linguagens são permitidas.',
        location_address: 'Lab de Jogos - UESPI',
        date_start: '2025-01-20 09:00:00',
        date_end: '2025-01-22 18:00:00',
        price: 30,
        type: 'paid',
        requires_approval: 0,
        max_registrations: 60,
        checkins_allowed: 2,
        status: 'published',
        workload_hours: 48
      }
    ];

    const insertEvent = (event) => {
      return new Promise((resolve, reject) => {
        const sql = `
          INSERT INTO events (
            organizer_id, title, description_short, description_full,
            location_address, location_url, date_start, date_end,
            price, type, requires_approval, max_registrations,
            checkins_allowed, status, workload_hours
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.run(
          sql,
          [
            event.organizer_id,
            event.title,
            event.description_short,
            event.description_full,
            event.location_address,
            event.location_url || null,
            event.date_start,
            event.date_end,
            event.price,
            event.type,
            event.requires_approval,
            event.max_registrations,
            event.checkins_allowed,
            event.status,
            event.workload_hours
          ],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
    };

    const eventIds = [];
    for (const event of events) {
      const id = await insertEvent(event);
      eventIds.push(id);
      console.log(`   ✓ ${event.title}`);
    }

    // Criar algumas inscrições de exemplo
    console.log('\n📝 Criando inscrições de exemplo...');
    
    const registrations = [
      { event_id: eventIds[0], user_id: userIds[2], status: 'approved' },
      { event_id: eventIds[0], user_id: userIds[3], status: 'approved' },
      { event_id: eventIds[1], user_id: userIds[2], status: 'pending' },
      { event_id: eventIds[2], user_id: userIds[3], status: 'approved' },
      { event_id: eventIds[2], user_id: userIds[4], status: 'approved' },
      { event_id: eventIds[4], user_id: userIds[2], status: 'approved' }
    ];

    const insertRegistration = (reg) => {
      return new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO registrations (event_id, user_id, status) VALUES (?, ?, ?)',
          [reg.event_id, reg.user_id, reg.status],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
    };

    for (const reg of registrations) {
      await insertRegistration(reg);
      console.log(`   ✓ Inscrição criada`);
    }

    console.log('\n✅ Seed concluído com sucesso!\n');
    console.log('📊 Resumo:');
    console.log(`   • ${users.length} usuários criados`);
    console.log(`   • ${events.length} eventos criados`);
    console.log(`   • ${registrations.length} inscrições criadas`);
    console.log('\n🔑 Credenciais de teste:');
    console.log('   Email: admin@test.com');
    console.log('   Senha: 123456\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro no seed:', error);
    process.exit(1);
  }
}, 1000);