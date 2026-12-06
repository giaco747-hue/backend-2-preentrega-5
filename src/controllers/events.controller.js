import mongoose from 'mongoose';
import { eventModel } from '../models/event.model.js';

// GET /api/events -> Consultar eventos publicados
export const getEvents = async (req, res) => {
  try {
    const events = await eventModel
      .find()
      .populate('organizer', 'first_name last_name email role')
      .lean();

    return res.status(200).json({
      status: 'success',
      payload: events
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// POST /api/events -> Crear evento (solo 'organizer' o 'admin')
export const createEvent = async (req, res) => {
  try {
    const { title, description, date, capacity } = req.body;

    if (!title || !description || !date || !capacity) {
      return res.status(400).json({
        status: 'error',
        message: 'Todos los campos (title, description, date, capacity) son obligatorios'
      });
    }

    const organizerId = req.user.id || req.user._id;

    const newEvent = await eventModel.create({
      title,
      description,
      date,
      capacity,
      organizer: organizerId
    });

    return res.status(201).json({
      status: 'success',
      payload: newEvent
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// PUT /api/events/:id -> Modificar o cancelar evento (dueño 'organizer' o cualquier 'admin')
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID de evento inválido'
      });
    }

    const event = await eventModel.findById(id);

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Evento no encontrado'
      });
    }

    const currentUserId = (req.user.id || req.user._id).toString();
    const isAdmin = req.user.role === 'admin';
    const isOwner = event.organizer.toString() === currentUserId;

    // Validación de propiedad de recursos:
    // Si no es admin y tampoco es el organizer que creó el evento, devuelve 403
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        status: 'error',
        message: 'No tenés permisos para realizar esta acción'
      });
    }

    const { title, description, date, capacity, status } = req.body;

    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (date !== undefined) event.date = date;
    if (capacity !== undefined) event.capacity = capacity;
    if (status !== undefined) event.status = status;

    await event.save();

    return res.status(200).json({
      status: 'success',
      payload: event
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};