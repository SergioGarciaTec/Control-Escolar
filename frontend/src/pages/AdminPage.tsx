import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

type AdminTab = 'usuarios' | 'asignaciones' | 'alumnos';

// Lista predefinida de grupos para el formulario de creación/edición
const GRUPOS_DISPONIBLES = [
    '1-A', '1-B', '1-C', '1-D', '1-E', '1-F',
    '2-A', '2-B', '2-C', '2-D', '2-E', '2-F',
    '3-A', '3-B', '3-C', '3-D', '3-E', '3-F',
];

interface AlumnoData {
    id: number;
    nombre: string;
    matricula: string;
    grupo: string;
    fecha_nacimiento: string;
}

export const AdminPage = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    
    const usuarioData = localStorage.getItem('usuario');
    const usuario = usuarioData ? JSON.parse(usuarioData) : null;
    
    const [tab, setTab] = useState<AdminTab>('alumnos');
    const [catalogos, setCatalogos] = useState<{ maestros: any[], alumnos: any[], materias: any[] }>({ maestros: [], alumnos: [], materias: [] });
    
    // --- FORMULARIOS ---
    const [formUsuario, setFormUsuario] = useState({ nombre: '', email: '', password: '', rol: '' });
    const [formAsignacion, setFormAsignacion] = useState({ maestro_id: '', alumno_id: '', materia_id: '' });
    const [formAlumno, setFormAlumno] = useState({ nombre: '', matricula: '', grupo: '', fecha_nacimiento: '' }); 
    
    // --- ESTADOS DE ALUMNOS  ---
    const [listaAlumnos, setListaAlumnos] = useState<AlumnoData[]>([]);
    const [gruposUnicos, setGruposUnicos] = useState<string[]>([]);
    const [grupoSeleccionado, setGrupoSeleccionado] = useState('');
    
    // --- ESTADOS MODAL EDICIÓN ---
    const [editandoAlumno, setEditandoAlumno] = useState<AlumnoData | null>(null);
    const [grupoEdit, setGrupoEdit] = useState('');


    useEffect(() => {
        cargarCatalogos();
        if (tab === 'alumnos') {
             cargarAlumnosYGrupos();
        }
    }, [tab]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    const cargarCatalogos = async () => {
        try {
            const res = await api.get('/controlescolar/catalogos');
            setCatalogos(res.data);
        } catch (error) {
            showToast('Error al cargar catálogos.', 'danger');
        }
    };
    
    const cargarAlumnosYGrupos = async () => {
        try {
            const [resAlumnos, resGrupos] = await Promise.all([
                api.get('/controlescolar/catalogos'),
                api.get('/controlescolar/grupos')
            ]);
            setListaAlumnos(resAlumnos.data.alumnos);
            setGruposUnicos(resGrupos.data);
            setGrupoSeleccionado('');
        } catch (error) {
            showToast('Error al cargar lista de alumnos o grupos.', 'danger');
        }
    };

    const handleCrearUsuario = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/controlescolar/usuarios', formUsuario);
            showToast('✅ Usuario creado correctamente', 'success');
            setFormUsuario({ nombre: '', email: '', password: '', rol: '' }); 
            cargarCatalogos(); 
        } catch (error: any) {
            showToast(error.response?.data?.mensaje || 'Error al crear el usuario', 'danger');
        }
    };

    const handleCrearAlumno = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/controlescolar/alumnos', formAlumno);
            showToast('✅ Alumno creado correctamente', 'success');
            setFormAlumno({ nombre: '', matricula: '', grupo: '', fecha_nacimiento: '' }); 
            cargarAlumnosYGrupos();
        } catch (error: any) {
            showToast(error.response?.data?.mensaje || 'Error al crear el alumno', 'danger');
        }
    };

    const handleModificarGrupo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editandoAlumno) return;

        try {
            await api.put(`/controlescolar/alumnos/${editandoAlumno.id}`, { grupo: grupoEdit });
            showToast('✅ Grupo de alumno actualizado correctamente', 'success');
            setEditandoAlumno(null);
            cargarAlumnosYGrupos();
        } catch (error: any) {
            showToast(error.response?.data?.mensaje || 'Error al modificar grupo.', 'danger');
        }
    };

    const handleEliminarAlumno = async (id: number) => {
        if (!window.confirm('⚠️ ¿Estás seguro de ELIMINAR este alumno? Se borrarán todas sus asignaciones y calificaciones.')) return;

        try {
            await api.delete(`/controlescolar/alumnos/${id}`);
            showToast('🗑️ Alumno eliminado correctamente.', 'info');
            cargarAlumnosYGrupos();
        } catch (error: any) {
            showToast(error.response?.data?.mensaje || 'Error al eliminar alumno.', 'danger');
        }
    };

    const abrirModalEdicion = (alumno: AlumnoData) => {
        setEditandoAlumno(alumno);
        setGrupoEdit(alumno.grupo);
    };


    const handleAsignar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formAsignacion.maestro_id || !formAsignacion.materia_id || !formAsignacion.alumno_id) {
             showToast('Debes seleccionar Maestro, Materia y Alumno para la asignación.', 'danger');
             return;
        }
        try {
            await api.post('/controlescolar/asignar', formAsignacion);
            showToast('✅ Asignación creada correctamente', 'success');
        } catch (error: any) {
            showToast(error.response?.data?.mensaje || 'Error al asignar (ya existe)', 'danger');
        }
    };

    const alumnosFiltradosPorGrupo = grupoSeleccionado 
        ? listaAlumnos.filter(a => a.grupo === grupoSeleccionado) 
        : listaAlumnos;

    const getTabClass = (currentTab: AdminTab) => 
        `nav-link fw-bold ${tab === currentTab ? 'bg-dark text-info border-info' : 'bg-transparent text-white-50 border-secondary'}`;

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    return (
        <div style={{ background: 'linear-gradient(135deg, #1c1f24 0%, #29313a 100%)', minHeight: '100vh', paddingBottom: '30px' }}>
            
            {/* --- NAVBAR --- */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow">
                <button className="navbar-brand fw-bold text-info btn btn-link text-decoration-none" onClick={() => navigate('/')}>
                    <i className="bi bi-mortarboard-fill me-2"></i>Sistema Escolar
                </button>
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

            <div className="container mt-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="text-white fw-light"><i className="bi bi-gear-fill me-2 text-info"></i> Panel de Administración</h2>
                        <p className="text-white-50">Gestión de entidades y carga académica</p>
                    </div>
                    <button className="btn btn-secondary btn-sm fw-bold" onClick={() => navigate('/')}>
                        <i className="bi bi-arrow-left me-2"></i> Volver
                    </button>
                </div>

                {/* PESTAÑAS */}
                <ul className="nav nav-tabs border-info mb-4">
                    <li className="nav-item">
                        <button className={getTabClass('usuarios')} onClick={() => setTab('usuarios')}>
                            <i className="bi bi-person-plus me-1"></i> Usuarios
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={getTabClass('alumnos')} onClick={() => setTab('alumnos')}>
                            <i className="bi bi-people-fill me-1"></i> Alumnos
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={getTabClass('asignaciones')} onClick={() => setTab('asignaciones')}>
                            <i className="bi bi-link-45deg me-1"></i> Carga Académica
                        </button>
                    </li>
                </ul>

                {/* --- CONTENIDO PESTAÑA: USUARIOS --- */}
                {tab === 'usuarios' && (
                    <div className="card shadow-lg p-4 bg-dark text-white border-info">
                        <h4>Registrar Nuevo Usuario</h4>
                        <form onSubmit={handleCrearUsuario}>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label>Nombre Completo</label>
                                    <input type="text" className="form-control bg-secondary text-white border-info" required 
                                        value={formUsuario.nombre} onChange={e => setFormUsuario({...formUsuario, nombre: e.target.value})} 
                                        autoComplete="off"
                                    />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label>Rol</label>
                                    <select className="form-select bg-secondary text-white border-info" 
                                        value={formUsuario.rol} onChange={e => setFormUsuario({...formUsuario, rol: e.target.value})}
                                        required
                                    >
                                        <option value="" disabled>Selecciona un Rol</option>
                                        <option value="MAESTRO">Maestro</option>
                                        <option value="CONTROL_ESCOLAR">Control Escolar (Admin)</option>
                                    </select>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label>Email</label>
                                    <input type="email" className="form-control bg-secondary text-white border-info" required 
                                        value={formUsuario.email} onChange={e => setFormUsuario({...formUsuario, email: e.target.value})} 
                                        autoComplete="off"
                                    />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label>Contraseña</label>
                                    <input type="password" className="form-control bg-secondary text-white border-info" required 
                                        value={formUsuario.password} onChange={e => setFormUsuario({...formUsuario, password: e.target.value})} 
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-info fw-bold text-dark">
                                <i className="bi bi-person-fill-add me-1"></i> Crear Usuario
                            </button>
                        </form>
                    </div>
                )}
                
                {/* --- CONTENIDO PESTAÑA: ALUMNOS --- */}
                {tab === 'alumnos' && (
                    <div className="card shadow-lg p-4 bg-dark text-white border-info">
                        <h4>Registrar Nuevo Alumno</h4>
                        <form onSubmit={handleCrearAlumno}>
                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label>Nombre Completo</label>
                                    <input type="text" className="form-control bg-secondary text-white border-info" required 
                                        value={formAlumno.nombre} onChange={e => setFormAlumno({...formAlumno, nombre: e.target.value})} />
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label>Matrícula</label>
                                    <input type="text" className="form-control bg-secondary text-white border-info" required 
                                        value={formAlumno.matricula} onChange={e => setFormAlumno({...formAlumno, matricula: e.target.value})} />
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label>Grupo</label>
                                    {/* SELECT DE GRUPOS */}
                                    <select className="form-select bg-secondary text-white border-info" required 
                                        value={formAlumno.grupo} onChange={e => setFormAlumno({...formAlumno, grupo: e.target.value})}>
                                        <option value="" disabled>Selecciona un Grupo</option>
                                        {GRUPOS_DISPONIBLES.map((grupo) => (
                                            <option key={grupo} value={grupo}>{grupo}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4 mb-4">
                                    <label>Fecha de Nacimiento (Opcional)</label>
                                    <input type="date" className="form-control bg-secondary text-white border-info" 
                                        value={formAlumno.fecha_nacimiento} onChange={e => setFormAlumno({...formAlumno, fecha_nacimiento: e.target.value})} />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-info fw-bold text-dark">
                                <i className="bi bi-person-plus-fill me-1"></i> Crear Alumno
                            </button>
                        </form>
                        
                        <hr className="border-secondary mt-5" />

                        {/* TABLA Y FILTRO DE ALUMNOS */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4 className="mt-2">Lista de Alumnos ({listaAlumnos.length})</h4>
                            <div style={{width: '250px'}}>
                                <select 
                                    className="form-select bg-dark text-white border-info"
                                    value={grupoSeleccionado}
                                    onChange={e => setGrupoSeleccionado(e.target.value)}
                                >
                                    <option value="">Todos los Grupos ({listaAlumnos.length})</option>
                                    {/* Usamos grupos únicos obtenidos de la BD para el filtro */}
                                    {gruposUnicos.map((grupo, index) => (
                                        <option key={index} value={grupo}>{grupo}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-dark table-hover mb-0 align-middle border-info">
                                <thead>
                                    <tr>
                                        <th>Matrícula</th>
                                        <th>Nombre</th>
                                        <th>Grupo</th>
                                        <th>F. Nacimiento</th>
                                        <th style={{width: '120px'}}>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {alumnosFiltradosPorGrupo.length > 0 ? (
                                        alumnosFiltradosPorGrupo.map(a => (
                                            <tr key={a.id}>
                                                <td><span className="badge bg-info text-dark">{a.matricula}</span></td>
                                                <td>{a.nombre}</td>
                                                <td>{a.grupo}</td>
                                                <td>{formatDate(a.fecha_nacimiento)}</td>
                                                <td>
                                                    {/* Botón de Edición */}
                                                    <button 
                                                        className="btn btn-sm btn-outline-warning me-2"
                                                        onClick={() => abrirModalEdicion(a)}
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    {/* Botón de Eliminación */}
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleEliminarAlumno(a.id)}
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="text-center text-white-50 p-4">
                                                <i className="bi bi-person-x display-4 d-block mb-2"></i>
                                                No hay alumnos registrados en este filtro.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                {/* --- CONTENIDO PESTAÑA: CARGA ACADÉMICA --- */}
                {tab === 'asignaciones' && (
                    <div className="card shadow-lg p-4 bg-dark text-white border-info">
                        <h4>Asignar Carga Académica</h4>
                        <p></p>
                        <form onSubmit={handleAsignar}>
                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label>Maestro</label>
                                    <select className="form-select bg-secondary text-white border-info" required 
                                        value={formAsignacion.maestro_id} onChange={e => setFormAsignacion({...formAsignacion, maestro_id: e.target.value})}>
                                        <option value="" disabled>Selecciona Maestro</option>
                                        {catalogos.maestros.map((m: any) => (
                                            <option key={m.id} value={m.id}>{m.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label>Materia</label>
                                    <select className="form-select bg-secondary text-white border-info" required 
                                        value={formAsignacion.materia_id} onChange={e => setFormAsignacion({...formAsignacion, materia_id: e.target.value})}>
                                        <option value="" disabled>Selecciona Materia</option>
                                        {catalogos.materias.map((m: any) => (
                                            <option key={m.id} value={m.id}>{m.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label>Alumno</label>
                                    <select className="form-select bg-secondary text-white border-info" required 
                                        value={formAsignacion.alumno_id} onChange={e => setFormAsignacion({...formAsignacion, alumno_id: e.target.value})}>
                                        <option value="" disabled>Selecciona Alumno</option>
                                        {catalogos.alumnos.map((a: any) => (
                                            <option key={a.id} value={a.id}>{a.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-info fw-bold text-dark">
                                <i className="bi bi-link-45deg me-1"></i> Guardar Asignación
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* --- MODAL DE EDICIÓN DE GRUPO --- */}
            {editandoAlumno && (
                <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content bg-dark text-white border-info">
                            <form onSubmit={handleModificarGrupo}>
                                <div className="modal-header bg-info text-dark border-secondary">
                                    <h5 className="modal-title fw-bold">✏️ Modificar Grupo de Alumno</h5>
                                    <button type="button" className="btn-close" onClick={() => setEditandoAlumno(null)}></button>
                                </div>
                                <div className="modal-body">
                                    <p className="fw-bold">Alumno: <span className="text-info">{editandoAlumno.nombre} ({editandoAlumno.matricula})</span></p>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold">Nuevo Grupo</label>
                                        {/* Select de Grupos para la edición */}
                                        <select 
                                            className="form-select form-select-lg text-center fw-bold bg-secondary text-white border-info"
                                            value={grupoEdit}
                                            onChange={(e) => setGrupoEdit(e.target.value)}
                                            required
                                        >
                                            <option value="" disabled>Selecciona un Grupo</option>
                                            {GRUPOS_DISPONIBLES.map((grupo) => (
                                                <option key={grupo} value={grupo}>{grupo}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer border-secondary">
                                    <button type="button" className="btn btn-secondary" onClick={() => setEditandoAlumno(null)}>Cancelar</button>
                                    <button type="submit" className="btn btn-info fw-bold text-dark">
                                        <i className="bi bi-save me-1"></i> Guardar Grupo
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};