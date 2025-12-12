import { useNavigate } from 'react-router-dom';

export const DashboardPage = () => {
    const navigate = useNavigate();
    
    const usuarioData = localStorage.getItem('usuario');
    const usuario = usuarioData ? JSON.parse(usuarioData) : null;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    return (
        // 1. Contenedor Principal 
        <div style={{
            background: 'linear-gradient(135deg, #1c1f24 0%, #29313a 100%)',
            minHeight: '100vh',
        }}>
            {/* --- NAVBAR OSCURO --- */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow">
                <a className="navbar-brand fw-bold text-info" href="#">
                    <i className="bi bi-mortarboard-fill me-2"></i>Sistema Escolar
                </a>
                <div className="ms-auto d-flex align-items-center text-white">
                    <span className="me-3 fw-light">
                        <i className="bi bi-person-circle me-2 text-info"></i>
                        {usuario?.nombre || 'Usuario'} (<span className="text-info">
                            {usuario?.rol.replace('_', ' ') || ''} 
                        </span>)
                    </span>
                    <button onClick={handleLogout} className="btn btn-sm btn-outline-light">
                        <i className="bi bi-box-arrow-right me-1"></i> Cerrar Sesión
                    </button>
                </div>
            </nav>

            {/* --- CONTENIDO --- */}
            <div className="container mt-5">
                <div className="card shadow-lg border-0" style={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                    backdropFilter: 'blur(3px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '15px'
                }}>
                    <div className="card-body text-center p-5 text-white">
                        <h1 className="display-4 fw-light text-info">
                            ¡Bienvenido, {usuario?.nombre.split(' ')[0]}!
                        </h1>
                        <p className="lead fw-light text-white-50">Has iniciado sesión correctamente.</p>
                        <hr className="my-4 border-secondary" />
                        
                        <div className="d-grid gap-3 d-sm-flex justify-content-sm-center">
                            
                            {/* BOTONES PARA MAESTROS */}
                            {usuario?.rol === 'MAESTRO' && (
                                <button 
                                    className="btn btn-success btn-lg px-4 gap-3 fw-bold"
                                    onClick={() => navigate('/alumnos')}
                                >
                                    <i className="bi bi-people-fill me-2"></i>
                                    Ver Mis Alumnos
                                </button>
                            )}
                            
                            {/* BOTONES PARA CONTROL ESCOLAR */}
                            {usuario?.rol === 'CONTROL_ESCOLAR' && (
                                <>
                                    <button 
                                        className="btn btn-info btn-lg px-4 gap-3 fw-bold text-dark" 
                                        onClick={() => navigate('/reportes')}
                                    >
                                        <i className="bi bi-bar-chart-line-fill me-2"></i>
                                        Ver Reportes Globales
                                    </button>

                                    <button 
                                        className="btn btn-secondary btn-lg px-4 gap-3 fw-bold mt-3 mt-sm-0 ms-sm-3"
                                        onClick={() => navigate('/admin')}
                                    >
                                        <i className="bi bi-gear-fill me-2"></i>
                                        Administración
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};