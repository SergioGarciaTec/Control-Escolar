const sequelize = require('./config/db');
const Usuario = require('./models/Usuario');
const Alumno = require('./models/Alumno');
const Materia = require('./models/Materia');
const Asignacion = require('./models/Asignacion');
const Calificacion = require('./models/Calificacion');
const bcrypt = require('bcryptjs');

const getMatricula = (index) => `A${String(index).padStart(3, '0')}`;
const getBirthDate = (year) => {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return date.toISOString().split('T')[0];
};

const seed = async () => {
    try {
        console.log('🌱 Iniciando siembra inteligente...');

        // 1. DEFINIR RELACIONES 
        Usuario.hasMany(Asignacion, { foreignKey: 'maestro_id' });
        Asignacion.belongsTo(Usuario, { foreignKey: 'maestro_id' });

        Alumno.hasMany(Asignacion, { foreignKey: 'alumno_id' });
        Asignacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });

        Materia.hasMany(Asignacion, { foreignKey: 'materia_id' });
        Asignacion.belongsTo(Materia, { foreignKey: 'materia_id' });

        // Relaciones de Calificaciones
        Alumno.hasMany(Calificacion, { foreignKey: 'alumno_id' });
        Calificacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });
        Materia.hasMany(Calificacion, { foreignKey: 'materia_id' });
        Calificacion.belongsTo(Materia, { foreignKey: 'materia_id' });
        Usuario.hasMany(Calificacion, { foreignKey: 'maestro_id' });
        Calificacion.belongsTo(Usuario, { foreignKey: 'maestro_id' });

        // 2. SINCRONIZAR 
        await sequelize.sync({ force: true });
        console.log('✅ Base de datos recreada con estructura correcta.');

        // 3. CREAR DATOS

        // Usuarios
        const salt = await bcrypt.genSalt(10);
        const passAdmin = await bcrypt.hash('admin123', salt);
        const passMaestro = await bcrypt.hash('maestro123', salt);

        await Usuario.create({ nombre: 'Lic. Roberto Martínez', email: 'RobertoAdmin@escuela.com', password_hash: passAdmin, rol: 'CONTROL_ESCOLAR' });
        
        const gabriela = await Usuario.create({ nombre: 'Ing. Gabriela Torres', email: 'GabrielaMaestro@escuela.com', password_hash: passMaestro, rol: 'MAESTRO' });
        const alejandro = await Usuario.create({ nombre: 'Lic. Alejandro Ruiz', email: 'AlejandroMaestro@escuela.com', password_hash: passMaestro, rol: 'MAESTRO' });
        const alonso = await Usuario.create({ nombre: 'Alonso Rodríguez', email: 'AlonsoMaestro@escuela.com', password_hash: passMaestro, rol: 'MAESTRO' });


        // Materias
        const mate = await Materia.create({ codigo: 'MAT101', nombre: 'Matemáticas I', descripcion: 'Álgebra' });
        const historia = await Materia.create({ codigo: 'HIS101', nombre: 'Historia de México', descripcion: 'Historia' });
        const prog = await Materia.create({ codigo: 'PROG1', nombre: 'Programación', descripcion: 'Código' });
        const bio = await Materia.create({ codigo: 'BIO101', nombre: 'Biología', descripcion: 'Biología' });

        // Alumnos
        const juan = await Alumno.create({ nombre: 'Juan Pérez', matricula: getMatricula(1), grupo: '1-A', fecha_nacimiento: getBirthDate(2007) });
        const maria = await Alumno.create({ nombre: 'María López', matricula: getMatricula(2), grupo: '1-A', fecha_nacimiento: getBirthDate(2007) });
        const carlos = await Alumno.create({ nombre: 'Carlos Ruiz', matricula: getMatricula(3), grupo: '1-B', fecha_nacimiento: getBirthDate(2008) });
        const ana = await Alumno.create({ nombre: 'Ana García', matricula: getMatricula(4), grupo: '2-C', fecha_nacimiento: getBirthDate(2006) });
        const luis = await Alumno.create({ nombre: 'Luis Torres', matricula: getMatricula(5), grupo: '2-C', fecha_nacimiento: getBirthDate(2006) });
        const rogelio = await Alumno.create({ nombre: 'Rogelio Blanco', matricula: getMatricula(6), grupo: '3-D', fecha_nacimiento: getBirthDate(2005) });
        const sofia = await Alumno.create({ nombre: 'Sofía Díaz', matricula: getMatricula(7), grupo: '3-D', fecha_nacimiento: getBirthDate(2005) });
        await Alumno.create({ nombre: 'Pedro Gómez', matricula: getMatricula(8), grupo: '3-D' }); // Alumno sin fecha

        // 4. ASIGNACIONES 
        
        // Gabriela -> Matemáticas -> Juan y María (Grupo 1-A)
        await Asignacion.bulkCreate([
            { maestro_id: gabriela.id, alumno_id: juan.id, materia_id: mate.id },
            { maestro_id: gabriela.id, alumno_id: maria.id, materia_id: mate.id }
        ]);

        // Alejandro -> Historia -> Carlos (Grupo 1-B) y Rogelio (Grupo 3-D)
        await Asignacion.bulkCreate([
            { maestro_id: alejandro.id, alumno_id: carlos.id, materia_id: historia.id },
            { maestro_id: alejandro.id, alumno_id: rogelio.id, materia_id: historia.id }
        ]);
        
        // Alonso -> Programación -> Ana y Luis (Grupo 2-C)
        await Asignacion.bulkCreate([
            { maestro_id: alonso.id, alumno_id: ana.id, materia_id: prog.id },
            { maestro_id: alonso.id, alumno_id: luis.id, materia_id: prog.id }
        ]);
        
        // Alonso -> Biología -> Sofía (Grupo 3-D)
        await Asignacion.bulkCreate([
            { maestro_id: alonso.id, alumno_id: sofia.id, materia_id: bio.id },
        ]);


        console.log('✅ Datos sembrados. Grupos y Fechas inicializadas.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error al sembrar:', error);
        process.exit(1);
    }
};

seed();