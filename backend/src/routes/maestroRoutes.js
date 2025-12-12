const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');

// Importamos los controladores
const alumnoController = require('../controllers/alumnoController');
const calificacionController = require('../controllers/calificacionController');

// Todas las rutas aquí requieren Token (authMiddleware)

// 1. Ver Alumnos
router.get('/alumnos', authMiddleware, alumnoController.obtenerAlumnos);

// 2. Ver Materias (Para llenar el formulario de calificación)
router.get('/materias', authMiddleware, calificacionController.obtenerMaterias);

// 3. Registrar/Actualizar Calificación
router.post('/calificaciones', authMiddleware, calificacionController.registrarCalificacion);

module.exports = router;