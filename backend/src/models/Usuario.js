const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(120),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true 
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  rol: {
    type: DataTypes.ENUM('MAESTRO', 'CONTROL_ESCOLAR'),
    allowNull: false
  }
}, {
  tableName: 'usuarios', // Nombre de la tabla en Postgres
  timestamps: true,      // Crea createdAt y updatedAt automáticamente
  updatedAt: 'updated_at',
  createdAt: 'created_at'
});

module.exports = Usuario;