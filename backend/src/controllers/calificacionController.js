const Calificacion = require('../models/Calificacion');
const Alumno = require('../models/Alumno');
const Materia = require('../models/Materia');
const Usuario = require('../models/Usuario');
const Asignacion = require('../models/Asignacion'); 
const bcrypt = require('bcryptjs');

exports.registrarCalificacion = async (req, res) => {
    try {
        const { alumno_id, materia_id, nota, observaciones } = req.body;
        const maestro_id = req.usuario.id; 
        const rolUsuario = req.usuario.rol; 

        // 1. Validar nota
        if (nota < 0 || nota > 100) {
            return res.status(400).json({ mensaje: 'La nota debe ser entre 0 y 100' });
        }

        // --- VALIDACIÓN DE ASIGNACIÓN (Solo para MAESTRO) ---
        if (rolUsuario === 'MAESTRO') {
            const existeAsignacion = await Asignacion.findOne({
                where: { maestro_id, alumno_id, materia_id }
            });

            if (!existeAsignacion) {
                return res.status(403).json({ 
                    mensaje: '⛔ Acceso denegado. No tienes asignado a este alumno en esta materia.' 
                });
            }
        }

        // 2. Buscar si ya existe calificación previa
        let calificacion = await Calificacion.findOne({
            where: {
                alumno_id,
                materia_id
            }
        });

        if (calificacion) {
            // --- ACTUALIZAR (UPDATE) ---

            // 🛡️ BLOQUEO DE PROPIEDAD: Solo el dueño original o el Admin puede editar.
            if (rolUsuario !== 'CONTROL_ESCOLAR' && calificacion.maestro_id !== maestro_id) {
                return res.status(403).json({ 
                    mensaje: '⛔ No tienes permiso para editar esta calificación. Pertenece a otro maestro.' 
                });
            }

            calificacion.nota = nota;
            calificacion.observaciones = observaciones;
            
        
            
            await calificacion.save();
            return res.json({ mensaje: 'Calificación actualizada correctamente', data: calificacion });

        } else {
            // --- CREAR (INSERT) ---
            calificacion = await Calificacion.create({
                alumno_id,
                materia_id,
                maestro_id, 
                nota,
                observaciones
            });
            return res.status(201).json({ mensaje: 'Calificación registrada correctamente', data: calificacion });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar la calificación' });
    }
};

// --- Funciones de Catálogo de Materias  ---
exports.obtenerMaterias = async (req, res) => {
    try {
        const maestroId = req.usuario.id;
        const materias = await Materia.findAll({
            include: [{
                model: Asignacion,
                where: { maestro_id: maestroId },
                attributes: []
            }],
            group: ['Materia.id'] 
        });
        res.json(materias);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener materias asignadas' });
    }
};

