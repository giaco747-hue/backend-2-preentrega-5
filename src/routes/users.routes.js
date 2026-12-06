import { Router } from 'express';
import { getAllUsers } from '../controllers/users.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';

const router = Router();

// Ruta administrativa: devuelve 401 sin sesión y 403 si el rol no es 'admin'
router.get('/', authMiddleware, authorize('admin'), getAllUsers);

export default router;