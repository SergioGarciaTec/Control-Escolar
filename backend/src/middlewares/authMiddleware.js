const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // 1. Leer el token del header (Authorization: Bearer <token>)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ mensaje: 'Acceso denegado. No hay token.' });
    }

    // 2. Verificar si el token es válido
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey123');
        req.usuario = decoded; // Guardamos los datos del usuario en la petición
        next(); 
    } catch (error) {
        return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
    }
};