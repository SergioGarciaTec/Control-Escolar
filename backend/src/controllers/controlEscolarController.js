const Calificacion = require('../models/Calificacion');
const Alumno = require('../models/Alumno');
const Materia = require('../models/Materia');
const Usuario = require('../models/Usuario');
const Asignacion = require('../models/Asignacion');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/db'); 

// --- 1. FUNCIONES DE REPORTE Y BORRADO DE CALIFICACIONES ---

exports.obtenerReporteGlobal = async (req, res) => {
    try {
        console.log("⚡ Generando reporte global...");
        const calificaciones = await Calificacion.findAll({
            include: [
                { model: Alumno },
                { model: Materia, as: 'datosMateria' },
                { model: Usuario }
            ],
            order: [['created_at', 'DESC']]
        });
        res.json(calificaciones);
    } catch (error) {
        console.error("❌ Error al generar el reporte:", error);
        res.status(500).json({ mensaje: 'Error al generar el reporte' });
    }
};

exports.eliminarCalificacion = async (req, res) => {
    try {
        const { id } = req.params;
        const calificacion = await Calificacion.findByPk(id);
        if (!calificacion) {
            return res.status(404).json({ mensaje: 'Calificación no encontrada' });
        }
        await calificacion.destroy(); // Soft Delete
        res.json({ mensaje: 'Calificación eliminada correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar calificación' });
    }
};

// --- 2. FUNCIONES CRUD DE ADMINISTRACIÓN Y CATÁLOGOS ---

// Crear Usuario (Maestro o Admin)
exports.crearUsuario = async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;

        const existe = await Usuario.findOne({ where: { email } });
        if (existe) return res.status(400).json({ mensaje: 'El email ya está registrado.' });

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const nuevoUsuario = await Usuario.create({
            nombre,
            email,
            password_hash,
            rol
        });

        res.status(201).json({ mensaje: 'Usuario creado exitosamente', data: nuevoUsuario });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear usuario' });
    }
};

// Crear Alumno 
exports.crearAlumno = async (req, res) => {
    try {
        const { nombre, matricula, fecha_nacimiento, grupo } = req.body;

        const existe = await Alumno.findOne({ where: { matricula } });
        if (existe) return res.status(400).json({ mensaje: 'La matrícula ya está registrada.' });

        const nuevoAlumno = await Alumno.create({
            nombre,
            matricula,
            fecha_nacimiento: fecha_nacimiento || null, 
            grupo
        });

        res.status(201).json({ mensaje: 'Alumno creado exitosamente', data: nuevoAlumno });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear alumno' });
    }
};

// Modificar Grupo de Alumno 
exports.modificarGrupoAlumno = async (req, res) => {
    try {
        const { id } = req.params;
        const { grupo } = req.body;

        if (!grupo) {
            return res.status(400).json({ mensaje: 'El campo "grupo" es requerido.' });
        }

        const alumno = await Alumno.findByPk(id);

        if (!alumno) {
            return res.status(404).json({ mensaje: 'Alumno no encontrado.' });
        }

        // Solo permitimos modificar el grupo
        alumno.grupo = grupo;
        await alumno.save();

        res.json({ mensaje: 'Grupo de alumno actualizado exitosamente.', data: alumno });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al modificar el grupo del alumno.' });
    }
};

// Eliminar Alumno 
exports.eliminarAlumno = async (req, res) => {
    try {
        const { id } = req.params;
        const alumno = await Alumno.findByPk(id);

        if (!alumno) {
            return res.status(404).json({ mensaje: 'Alumno no encontrado.' });
        }

        // Sequelize.destroy() ejecutará la eliminación en cascada si las relaciones están configuradas
        await alumno.destroy();

        res.json({ mensaje: 'Alumno eliminado exitosamente.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar el alumno.' });
    }
};

// Crear Asignación (Vincular Maestro-Alumno-Materia)
exports.crearAsignacion = async (req, res) => {
    try {
        const { maestro_id, alumno_id, materia_id } = req.body;

        const existe = await Asignacion.findOne({
            where: { maestro_id, alumno_id, materia_id }
        });

        if (existe) return res.status(400).json({ mensaje: 'Esta asignación ya existe.' });

        await Asignacion.create({ maestro_id, alumno_id, materia_id });

        res.status(201).json({ mensaje: 'Asignación creada exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear asignación' });
    }
};

// Obtener Catálogos (Para Selects)
exports.obtenerCatalogos = async (req, res) => {
    try {
        const maestros = await Usuario.findAll({ where: { rol: 'MAESTRO' } });
        const alumnos = await Alumno.findAll();
        const materias = await Materia.findAll();

        res.json({ maestros, alumnos, materias });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al cargar catálogos' });
    }
};

// Obtener lista de Grupos únicos
exports.obtenerGrupos = async (req, res) => {
    try {
        const grupos = await Alumno.findAll({
            attributes: [
                [sequelize.fn('DISTINCT', sequelize.col('grupo')), 'grupo']
            ],
            order: [['grupo', 'ASC']]
        });
        
        res.json(grupos.map(g => g.grupo).filter(g => g)); 
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener lista de grupos' });
    }
};