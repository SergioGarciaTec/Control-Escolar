import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export const LoginPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', { email, password });
            
            // Guardar token y datos del usuario
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
            
            navigate('/'); // Redirigir al Dashboard
            
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.mensaje || 'Error de conexión o credenciales inválidas.');
        } finally {
            setLoading(false);
        }
    };

    return (
        // 1. Contenedor Principal 
        <div style={{
            background: 'linear-gradient(135deg, #1c1f24 0%, #29313a 100%)', 
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            
            {/* 2. Tarjeta de Login Centrada */}
            <div className="card shadow-lg border-0" style={{
                width: '100%',
                maxWidth: '420px',
                borderRadius: '15px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                backdropFilter: 'blur(3px)', 
                border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
                <div className="card-body p-5">
                    
                    {/* Título y Branding */}
                    <div className="text-center mb-4 text-white">
                        <i className="bi bi-mortarboard-fill text-info display-4 mb-2"></i>
                        <h2 className="fw-light">Sistema Escolar</h2>
                        <p className="text-white">Accede a tu cuenta de maestro o administrador</p> 
                    </div>

                    {/* Mensaje de Error */}
                    {error && (
                        <div className="alert alert-danger py-2 text-center" role="alert">
                            {error}
                        </div>
                    )}
                    
                    {/* Formulario */}
                    <form onSubmit={handleLogin}>
                        
                        <div className="mb-3">
                            <label className="form-label text-light">Email</label>
                            <div className="input-group">
                                <span className="input-group-text bg-dark border-secondary text-info"><i className="bi bi-person-fill"></i></span>
                                <input
                                    type="email"
                                    className="form-control bg-dark text-white border-secondary"
                                    placeholder="ejemplo@escuela.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label text-light">Contraseña</label>
                            <div className="input-group">
                                <span className="input-group-text bg-dark border-secondary text-info"><i className="bi bi-lock-fill"></i></span>
                                <input
                                    type="password"
                                    className="form-control bg-dark text-white border-secondary"
                                    placeholder="********"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="d-grid">
                            <button type="submit" className="btn btn-info btn-lg fw-bold" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Ingresando...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-box-arrow-in-right me-2"></i> Iniciar Sesión
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};