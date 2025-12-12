const Alumno = require('./Alumno');
const Materia = require('./Materia');
const Calificacion = require('./Calificacion');
const Usuario = require('./Usuario');

// Definimos las relaciones aquí para asegurar que se carguen en orden
const definirAsociaciones = () => {
    // 1. Alumno - Calificación
    Alumno.hasMany(Calificacion, { foreignKey: 'alumno_id' });
    Calificacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });

    // 2. Materia - Calificación
    Materia.hasMany(Calificacion, { foreignKey: 'materia_id' });
    Calificacion.belongsTo(Materia, { foreignKey: 'materia_id' });

    // 3. Maestro - Calificación
    Usuario.hasMany(Calificacion, { foreignKey: 'maestro_id' });
    Calificacion.belongsTo(Usuario, { foreignKey: 'maestro_id' });

    console.log('🔗 Asociaciones (Relaciones) cargadas correctamente.');
};

module.exports = definirAsociaciones;