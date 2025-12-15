const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  getRegistrationById,
  getEventRegistrations,
  approveRegistration,
  rejectRegistration,
  checkin
} = require('../controllers/registrationController');
const { authMiddleware } = require('../middleware/auth');

/**
 * @route   GET /api/registrations/my-registrations
 * @desc    Listar minhas inscrições
 * @access  Private
 */
router.get('/my-registrations', authMiddleware, getMyRegistrations);

/**
 * @route   GET /api/registrations/:id
 * @desc    Buscar inscrição específica (cartão virtual)
 * @access  Private
 */
router.get('/:id', authMiddleware, getRegistrationById);

/**
 * @route   POST /api/registrations/events/:eventId
 * @desc    Inscrever-se em evento
 * @access  Private
 */
router.post('/events/:eventId', authMiddleware, registerForEvent);

/**
 * @route   GET /api/registrations/events/:eventId/list
 * @desc    Listar inscrições de um evento (organizador)
 * @access  Private
 */
router.get('/events/:eventId/list', authMiddleware, getEventRegistrations);

/**
 * @route   PUT /api/registrations/:id/approve
 * @desc    Aprovar inscrição (organizador)
 * @access  Private
 */
router.put('/:id/approve', authMiddleware, approveRegistration);

/**
 * @route   PUT /api/registrations/:id/reject
 * @desc    Recusar inscrição (organizador)
 * @access  Private
 */
router.put('/:id/reject', authMiddleware, rejectRegistration);

/**
 * @route   POST /api/registrations/:registrationId/checkin
 * @desc    Fazer check-in (organizador)
 * @access  Private
 */
router.post('/:registrationId/checkin', authMiddleware, checkin);

module.exports = router;