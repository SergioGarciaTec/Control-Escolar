const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Buscar usuario
        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        // 2. Verificar contraseña
        const esCorrecta = await bcrypt.compare(password, usuario.password_hash);
        if (!esCorrecta) {
            return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
        }

        // 3. Generar Token
        const payload = {
            id: usuario.id,
            nombre: usuario.nombre,
            rol: usuario.rol
        };

        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET || 'supersecretkey123', 
            { expiresIn: '2h' }
        );

        res.json({
            mensaje: 'Autenticación exitosa',
            token: token,
            usuario: payload
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
};