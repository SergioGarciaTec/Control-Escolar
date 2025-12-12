const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const controlEscolarController = require('../controllers/controlEscolarController');

// --- RUTAS DE REPORTES Y CALIFICACIONES ---
router.get('/reporte', authMiddleware, controlEscolarController.obtenerReporteGlobal);
router.delete('/calificaciones/:id', authMiddleware, controlEscolarController.eliminarCalificacion);

// --- RUTAS DE ADMINISTRACIÓN Y CATÁLOGOS ---
// Usuarios
router.post('/usuarios', authMiddleware, controlEscolarController.crearUsuario);

// Alumnos (CRUD)
router.post('/alumnos', authMiddleware, controlEscolarController.crearAlumno);
router.put('/alumnos/:id', authMiddleware, controlEscolarController.modificarGrupoAlumno);
router.delete('/alumnos/:id', authMiddleware, controlEscolarController.eliminarAlumno);

// Asignaciones
router.post('/asignar', authMiddleware, controlEscolarController.crearAsignacion);

// Catálogos
router.get('/catalogos', authMiddleware, controlEscolarController.obtenerCatalogos);
router.get('/grupos', authMiddleware, controlEscolarController.obtenerGrupos);

module.exports = router;