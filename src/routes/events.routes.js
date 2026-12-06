import { Router } from 'express';
import {
  getEvents,
  createEvent,
  updateEvent
} from '../controllers/events.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';

const router = Router();

// Consultar eventos publicados (abierto)
router.get('/', getEvents);

// Crear evento: exige sesión válida (401) y rol 'organizer' o 'admin' (403)
router.post('/', authMiddleware, authorize('organizer', 'admin'), createEvent);

// Modificar o cancelar evento: exige sesión (401), rol (403) y propiedad del recurso en el controlador (403)
router.put('/:id', authMiddleware, authorize('organizer', 'admin'), updateEvent);

export default router;