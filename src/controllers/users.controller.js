import { userModel } from '../models/user.model.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find().select('-password').lean();
    return res.status(200).json({
      status: 'success',
      payload: users
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Error interno al obtener los usuarios'
    });
  }
};