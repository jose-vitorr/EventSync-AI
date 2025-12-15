const db = require('../config/database');

/**
 * Inscrever-se em um evento
 */
const registerForEvent = (req, res) => {
  const userId = req.user.id;
  const { eventId } = req.params;

  // Buscar evento
  db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar evento',
        error: err.message
      });
    }

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento não encontrado'
      });
    }

    // Verificar se já está inscrito
    db.get(
      'SELECT * FROM registrations WHERE event_id = ? AND user_id = ?',
      [eventId, userId],
      (err, existingReg) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao verificar inscrição',
            error: err.message
          });
        }

        if (existingReg) {
          return res.status(400).json({
            success: false,
            message: 'Você já está inscrito neste evento'
          });
        }

        // Verificar vagas disponíveis
        if (event.max_registrations) {
          db.get(
            'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "approved"',
            [eventId],
            (err, result) => {
              if (err) {
                return res.status(500).json({
                  success: false,
                  message: 'Erro ao verificar vagas'
                });
              }

              if (result.count >= event.max_registrations) {
                return res.status(400).json({
                  success: false,
                  message: 'Evento lotado'
                });
              }

              // Criar inscrição
              createRegistration(event, userId, eventId, res);
            }
          );
        } else {
          // Criar inscrição sem verificar vagas
          createRegistration(event, userId, eventId, res);
        }
      }
    );
  });
};

/**
 * Função auxiliar para criar inscrição
 */
const createRegistration = (event, userId, eventId, res) => {
  // Determinar status inicial
  let status = 'pending';
  
  // Se evento é gratuito e não requer aprovação, aprovar automaticamente
  if (event.type === 'free' && !event.requires_approval) {
    status = 'approved';
  }
  
  // Se evento é pago, status aguardando pagamento
  if (event.type === 'paid') {
    status = 'awaiting_payment';
  }

  const sql = `
    INSERT INTO registrations (event_id, user_id, status)
    VALUES (?, ?, ?)
  `;

  db.run(sql, [eventId, userId, status], function(err) {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao criar inscrição',
        error: err.message
      });
    }

    // Buscar inscrição criada com dados do evento
    const selectSql = `
      SELECT 
        r.*,
        e.title as event_title,
        e.date_start,
        e.location_address,
        e.type as event_type,
        e.price
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      WHERE r.id = ?
    `;

    db.get(selectSql, [this.lastID], (err, registration) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar inscrição criada'
        });
      }

      res.status(201).json({
        success: true,
        message: status === 'approved' 
          ? 'Inscrição confirmada com sucesso!' 
          : status === 'awaiting_payment'
          ? 'Aguardando confirmação de pagamento'
          : 'Inscrição enviada! Aguardando aprovação do organizador',
        data: registration
      });
    });
  });
};

/**
 * Listar minhas inscrições
 */
const getMyRegistrations = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      r.*,
      e.title as event_title,
      e.description_short,
      e.date_start,
      e.date_end,
      e.location_address,
      e.type as event_type,
      e.price,
      e.banner_url,
      e.status as event_status,
      u.name as organizer_name
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    JOIN users u ON e.organizer_id = u.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
  `;

  db.all(sql, [userId], (err, registrations) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar inscrições',
        error: err.message
      });
    }

    res.json({
      success: true,
      data: registrations,
      count: registrations.length
    });
  });
};

/**
 * Buscar inscrição específica (para cartão virtual)
 */
const getRegistrationById = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const sql = `
    SELECT 
      r.*,
      e.title as event_title,
      e.date_start,
      e.date_end,
      e.location_address,
      e.checkins_allowed,
      u.name as user_name
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    JOIN users u ON r.user_id = u.id
    WHERE r.id = ? AND r.user_id = ?
  `;

  db.get(sql, [id, userId], (err, registration) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar inscrição',
        error: err.message
      });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Inscrição não encontrada'
      });
    }

    res.json({
      success: true,
      data: registration
    });
  });
};

/**
 * Listar inscrições de um evento (organizador)
 */
const getEventRegistrations = (req, res) => {
  const { eventId } = req.params;
  const organizerId = req.user.id;
  const { status } = req.query;

  // Verificar se evento pertence ao organizador
  db.get('SELECT * FROM events WHERE id = ? AND organizer_id = ?', [eventId, organizerId], (err, event) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar evento',
        error: err.message
      });
    }

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento não encontrado ou você não tem permissão'
      });
    }

    let sql = `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        u.city as user_city
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = ?
    `;

    const params = [eventId];

    // Filtro por status
    if (status) {
      sql += ' AND r.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY r.created_at DESC';

    db.all(sql, params, (err, registrations) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar inscrições',
          error: err.message
        });
      }

      res.json({
        success: true,
        data: registrations,
        count: registrations.length
      });
    });
  });
};

/**
 * Aprovar inscrição (organizador)
 */
const approveRegistration = (req, res) => {
  const { id } = req.params;
  const organizerId = req.user.id;

  // Verificar se inscrição pertence a evento do organizador
  const sql = `
    SELECT r.*, e.organizer_id
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    WHERE r.id = ?
  `;

  db.get(sql, [id], (err, registration) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar inscrição',
        error: err.message
      });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Inscrição não encontrada'
      });
    }

    if (registration.organizer_id !== organizerId) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para aprovar esta inscrição'
      });
    }

    db.run('UPDATE registrations SET status = ? WHERE id = ?', ['approved', id], function(err) {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao aprovar inscrição',
          error: err.message
        });
      }

      res.json({
        success: true,
        message: 'Inscrição aprovada com sucesso'
      });
    });
  });
};

/**
 * Recusar inscrição (organizador)
 */
const rejectRegistration = (req, res) => {
  const { id } = req.params;
  const organizerId = req.user.id;

  // Verificar se inscrição pertence a evento do organizador
  const sql = `
    SELECT r.*, e.organizer_id
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    WHERE r.id = ?
  `;

  db.get(sql, [id], (err, registration) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar inscrição',
        error: err.message
      });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Inscrição não encontrada'
      });
    }

    if (registration.organizer_id !== organizerId) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para recusar esta inscrição'
      });
    }

    db.run('UPDATE registrations SET status = ? WHERE id = ?', ['rejected', id], function(err) {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao recusar inscrição',
          error: err.message
        });
      }

      res.json({
        success: true,
        message: 'Inscrição recusada'
      });
    });
  });
};

/**
 * Fazer check-in (organizador)
 */
const checkin = (req, res) => {
  const { registrationId } = req.params;
  const organizerId = req.user.id;

  // Verificar se inscrição pertence a evento do organizador
  const sql = `
    SELECT r.*, e.organizer_id, e.checkins_allowed
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    WHERE r.id = ?
  `;

  db.get(sql, [registrationId], (err, registration) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar inscrição',
        error: err.message
      });
    }

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Inscrição não encontrada'
      });
    }

    if (registration.organizer_id !== organizerId) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão'
      });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Inscrição não está aprovada'
      });
    }

    // Verificar limite de check-ins
    if (registration.checkins_done >= registration.checkins_allowed) {
      return res.status(400).json({
        success: false,
        message: 'Limite de check-ins atingido'
      });
    }

    // Registrar check-in
    db.run(
      'INSERT INTO checkin_records (registration_id, method) VALUES (?, ?)',
      [registrationId, 'manual'],
      function(err) {
        if (err) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao registrar check-in',
            error: err.message
          });
        }

        // Atualizar contador
        db.run(
          'UPDATE registrations SET checkins_done = checkins_done + 1 WHERE id = ?',
          [registrationId],
          function(err) {
            if (err) {
              return res.status(500).json({
                success: false,
                message: 'Erro ao atualizar contador'
              });
            }

            res.json({
              success: true,
              message: 'Check-in realizado com sucesso',
              data: {
                checkins_done: registration.checkins_done + 1,
                checkins_allowed: registration.checkins_allowed
              }
            });
          }
        );
      }
    );
  });
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getRegistrationById,
  getEventRegistrations,
  approveRegistration,
  rejectRegistration,
  checkin
};