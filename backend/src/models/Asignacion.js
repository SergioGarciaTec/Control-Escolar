const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Asignacion = sequelize.define('Asignacion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    }

}, {
    tableName: 'asignaciones',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Asignacion;