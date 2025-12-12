const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Calificacion = sequelize.define('Calificacion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nota: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: {
            min: 0,
            max: 100
        }
    },
    observaciones: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'calificaciones',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true
});

module.exports = Calificacion;