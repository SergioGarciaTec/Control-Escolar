const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Alumno = sequelize.define('Alumno', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    matricula: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    grupo: {
        type: DataTypes.STRING(50)
    },
    fecha_nacimiento: {
        type: DataTypes.DATEONLY, 
        allowNull: true
    }
}, {
    tableName: 'alumnos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Alumno;