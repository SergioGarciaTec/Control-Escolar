const Alumno = require('../models/Alumno');
const Calificacion = require('../models/Calificacion');
const Asignacion = require('../models/Asignacion');

exports.obtenerAlumnos = async (req, res) => {
    try {
        const maestroId = req.usuario.id;

        const alumnos = await Alumno.findAll({
            include: [
                { 
                    model: Asignacion, 
                    where: { maestro_id: maestroId }, 
                    attributes: ['materia_id'] 
                },
                {
                    model: Calificacion,
                    required: false, 
                }
            ],
            order: [['nombre', 'ASC']]
        });

        res.json(alumnos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener alumnos asignados' });
    }
};