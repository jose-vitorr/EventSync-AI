const express = require('express');
const router = express.Router();
const {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  getMyEvents,
  deleteEvent
} = require('../controllers/eventController');
const { authMiddleware } = require('../middleware/auth');

/**
 * @route   GET /api/events
 * @desc    Listar todos os eventos (público)
 * @access  Public
 */
router.get('/', listEvents);

/**
 * @route   GET /api/events/my-events
 * @desc    Listar eventos do organizador
 * @access  Private
 */
router.get('/my-events', authMiddleware, getMyEvents);

/**
 * @route   GET /api/events/:id
 * @desc    Buscar evento por ID (público)
 * @access  Public
 */
router.get('/:id', getEventById);

/**
 * @route   POST /api/events
 * @desc    Criar novo evento
 * @access  Private
 */
router.post('/', authMiddleware, createEvent);

/**
 * @route   PUT /api/events/:id
 * @desc    Atualizar evento
 * @access  Private
 */
router.put('/:id', authMiddleware, updateEvent);

/**
 * @route   DELETE /api/events/:id
 * @desc    Deletar evento
 * @access  Private
 */
router.delete('/:id', authMiddleware, deleteEvent);

module.exports = router;