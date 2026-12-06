import mongoose from 'mongoose';

const eventCollection = 'events';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    date: {
      type: Date,
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 1
    },
    status: {
      type: String,
      enum: ['published', 'cancelled'],
      default: 'published'
    },
    // Guarda el _id del usuario (organizer/admin) que creó el evento para validar propiedad
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const eventModel = mongoose.model(eventCollection, eventSchema);