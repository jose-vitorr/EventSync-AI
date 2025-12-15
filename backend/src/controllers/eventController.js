const db = require('../config/database');

/**
 * Listar todos os eventos (público)
 */
const listEvents = (req, res) => {
  const { type, status, search } = req.query;
  
  let sql = `
    SELECT 
      e.*,
      u.name as organizer_name,
      u.rating as organizer_rating,
      (SELECT COUNT(*) FROM registrations WHERE event_id = e.id AND status = 'approved') as registered_count
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE 1=1
  `;
  
  const params = [];

  // Filtros
  if (type && type !== 'all') {
    sql += ' AND e.type = ?';
    params.push(type);
  }

  if (status) {
    sql += ' AND e.status = ?';
    params.push(status);
  } else {
    // Por padrão, mostrar apenas eventos publicados
    sql += ' AND e.status = ?';
    params.push('published');
  }

  if (search) {
    sql += ' AND (e.title LIKE ? OR e.description_short LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY e.date_start DESC';

  db.all(sql, params, (err, events) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar eventos',
        error: err.message
      });
    }

    // Calcular vagas disponíveis
    const eventsWithSpots = events.map(event => ({
      ...event,
      available_spots: event.max_registrations 
        ? event.max_registrations - event.registered_count 
        : null,
      requires_approval: Boolean(event.requires_approval)
    }));

    res.json({
      success: true,
      data: eventsWithSpots,
      count: eventsWithSpots.length
    });
  });
};

/**
 * Buscar evento por ID (público)
 */
const getEventById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT 
      e.*,
      u.name as organizer_name,
      u.email as organizer_email,
      u.rating as organizer_rating,
      (SELECT COUNT(*) FROM registrations WHERE event_id = e.id AND status = 'approved') as registered_count
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = ?
  `;

  db.get(sql, [id], (err, event) => {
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

    // Calcular vagas disponíveis
    event.available_spots = event.max_registrations 
      ? event.max_registrations - event.registered_count 
      : null;
    event.requires_approval = Boolean(event.requires_approval);

    res.json({
      success: true,
      data: event
    });
  });
};

/**
 * Criar novo evento (organizador autenticado)
 */
const createEvent = (req, res) => {
  const organizerId = req.user.id;
  const {
    title,
    description_short,
    description_full,
    location_address,
    location_url,
    date_start,
    date_end,
    price,
    type,
    requires_approval,
    max_registrations,
    checkins_allowed,
    status,
    banner_url,
    workload_hours
  } = req.body;

  // Validações
  if (!title || !date_start) {
    return res.status(400).json({
      success: false,
      message: 'Título e data de início são obrigatórios'
    });
  }

  const sql = `
    INSERT INTO events (
      organizer_id, title, description_short, description_full,
      location_address, location_url, date_start, date_end,
      price, type, requires_approval, max_registrations,
      checkins_allowed, status, banner_url, workload_hours
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    organizerId,
    title,
    description_short || null,
    description_full || null,
    location_address || null,
    location_url || null,
    date_start,
    date_end || null,
    price || 0,
    type || 'free',
    requires_approval ? 1 : 0,
    max_registrations || null,
    checkins_allowed || 1,
    status || 'draft',
    banner_url || null,
    workload_hours || null
  ];

  db.run(sql, params, function(err) {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao criar evento',
        error: err.message
      });
    }

    // Buscar evento criado
    db.get('SELECT * FROM events WHERE id = ?', [this.lastID], (err, event) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar evento criado'
        });
      }

      res.status(201).json({
        success: true,
        message: 'Evento criado com sucesso',
        data: event
      });
    });
  });
};

/**
 * Atualizar evento (organizador autenticado)
 */
const updateEvent = (req, res) => {
  const { id } = req.params;
  const organizerId = req.user.id;

  // Verificar se evento pertence ao organizador
  db.get('SELECT * FROM events WHERE id = ? AND organizer_id = ?', [id, organizerId], (err, event) => {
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

    const {
      title,
      description_short,
      description_full,
      location_address,
      location_url,
      date_start,
      date_end,
      price,
      type,
      requires_approval,
      max_registrations,
      checkins_allowed,
      status,
      banner_url,
      workload_hours
    } = req.body;

    const sql = `
      UPDATE events SET
        title = COALESCE(?, title),
        description_short = COALESCE(?, description_short),
        description_full = COALESCE(?, description_full),
        location_address = COALESCE(?, location_address),
        location_url = COALESCE(?, location_url),
        date_start = COALESCE(?, date_start),
        date_end = COALESCE(?, date_end),
        price = COALESCE(?, price),
        type = COALESCE(?, type),
        requires_approval = COALESCE(?, requires_approval),
        max_registrations = COALESCE(?, max_registrations),
        checkins_allowed = COALESCE(?, checkins_allowed),
        status = COALESCE(?, status),
        banner_url = COALESCE(?, banner_url),
        workload_hours = COALESCE(?, workload_hours)
      WHERE id = ?
    `;

    const params = [
      title,
      description_short,
      description_full,
      location_address,
      location_url,
      date_start,
      date_end,
      price,
      type,
      requires_approval !== undefined ? (requires_approval ? 1 : 0) : undefined,
      max_registrations,
      checkins_allowed,
      status,
      banner_url,
      workload_hours,
      id
    ];

    db.run(sql, params, function(err) {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao atualizar evento',
          error: err.message
        });
      }

      // Buscar evento atualizado
      db.get('SELECT * FROM events WHERE id = ?', [id], (err, updatedEvent) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao buscar evento atualizado'
          });
        }

        res.json({
          success: true,
          message: 'Evento atualizado com sucesso',
          data: updatedEvent
        });
      });
    });
  });
};

/**
 * Listar eventos do organizador
 */
const getMyEvents = (req, res) => {
  const organizerId = req.user.id;

  const sql = `
    SELECT 
      e.*,
      (SELECT COUNT(*) FROM registrations WHERE event_id = e.id AND status = 'approved') as registered_count,
      (SELECT COUNT(*) FROM registrations WHERE event_id = e.id AND status = 'pending') as pending_count
    FROM events e
    WHERE e.organizer_id = ?
    ORDER BY e.created_at DESC
  `;

  db.all(sql, [organizerId], (err, events) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao buscar eventos',
        error: err.message
      });
    }

    const eventsWithSpots = events.map(event => ({
      ...event,
      available_spots: event.max_registrations 
        ? event.max_registrations - event.registered_count 
        : null,
      requires_approval: Boolean(event.requires_approval)
    }));

    res.json({
      success: true,
      data: eventsWithSpots,
      count: eventsWithSpots.length
    });
  });
};

/**
 * Deletar evento (organizador)
 */
const deleteEvent = (req, res) => {
  const { id } = req.params;
  const organizerId = req.user.id;

  // Verificar se evento pertence ao organizador
  db.get('SELECT * FROM events WHERE id = ? AND organizer_id = ?', [id, organizerId], (err, event) => {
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

    db.run('DELETE FROM events WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao deletar evento',
          error: err.message
        });
      }

      res.json({
        success: true,
        message: 'Evento deletado com sucesso'
      });
    });
  });
};

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  getMyEvents,
  deleteEvent
};