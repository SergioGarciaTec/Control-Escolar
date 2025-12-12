const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    'school_db',
    'admin',
    'admin',
    {
        host: '127.0.0.1',  
        dialect: 'postgres',
        port: 5433,         
        logging: false,
    }
);

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a la base de datos establecida correctamente.');
    } catch (error) {
        console.error('❌ No se pudo conectar a la base de datos:', error);
    }
};

testConnection();

module.exports = sequelize;