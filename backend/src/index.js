const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');

// --- IMPORTAR MODELOS ---
const Usuario = require('./models/Usuario');
const Alumno = require('./models/Alumno');
const Materia = require('./models/Materia');
const Calificacion = require('./models/Calificacion');
const Asignacion = require('./models/Asignacion');

// --- IMPORTAR RUTAS ---
const authRoutes = require('./routes/authRoutes');
const maestroRoutes = require('./routes/maestroRoutes'); 
const controlEscolarRoutes = require('./routes/controlEscolarRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- DEFINIR RELACIONES ---

// 1. Calificaciones 
Alumno.hasMany(Calificacion, { foreignKey: 'alumno_id' });
Calificacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });

Materia.hasMany(Calificacion, { foreignKey: 'materia_id' });
Calificacion.belongsTo(Materia, { foreignKey: 'materia_id', as: 'datosMateria' });

Usuario.hasMany(Calificacion, { foreignKey: 'maestro_id' });
Calificacion.belongsTo(Usuario, { foreignKey: 'maestro_id' });

// 2. ASIGNACIONES 
Usuario.hasMany(Asignacion, { foreignKey: 'maestro_id' });
Asignacion.belongsTo(Usuario, { foreignKey: 'maestro_id' });

Alumno.hasMany(Asignacion, { foreignKey: 'alumno_id' });
Asignacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });

Materia.hasMany(Asignacion, { foreignKey: 'materia_id' });
Asignacion.belongsTo(Materia, { foreignKey: 'materia_id', as: 'datosMateria' }); 

console.log('🔗 Relaciones y Asignaciones configuradas.');

// --- RUTAS ---
app.use('/api/auth', authRoutes);
app.use('/api/maestro', maestroRoutes);
app.use('/api/controlescolar', controlEscolarRoutes);

app.get('/', (req, res) => {
  res.send('¡El servidor del Sistema Escolar está funcionando! 🚀');
});

// --- ARRANCAR ---
const startServer = async () => {
  try {
    await sequelize.sync({ alter: true }); 
    console.log('✅ Base de datos sincronizada');
    
    app.listen(PORT, () => {
      console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
  }
};

startServer();