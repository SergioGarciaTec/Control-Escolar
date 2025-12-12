import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { Alumno, Materia } from '../types';
import { useToast } from '../context/ToastContext'; 

export const AlumnosPage = () => {
    const navigate = useNavigate();
    const { showToast } = useToast(); 
    
    const usuarioData = localStorage.getItem('usuario');
    const usuario = usuarioData ? JSON.parse(usuarioData) : null;
    
    const [alumnos, setAlumnos] = useState<Alumno[]>([]);
    const [materias, setMaterias] = useState<Materia[]>([]);
    
    const [materiaSeleccionada, setMateriaSeleccionada] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<Alumno | null>(null);
    const [nota, setNota] = useState('');
    const [observaciones, setObservaciones] = useState('');
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    const cargarDatos = async () => {
        try {
            const [resAlumnos, resMaterias] = await Promise.all([
                api.get<Alumno[]>('/maestro/alumnos'),
                api.get<Materia[]>('/maestro/materias')
            ]);
            
            setAlumnos(resAlumnos.data);
            setMaterias(resMaterias.data);

            if (resMaterias.data.length > 0) {
                setMateriaSeleccionada(resMaterias.data[0].id.toString());
            }
        } catch (err) {
            console.error(err);
            setError('Error de conexión al cargar datos.');
            showToast('Error al cargar datos. Consulte la consola.', 'danger'); 
        } finally {
            setLoading(false);
        }
    };

    const alumnosFiltrados = alumnos.filter(alumno => {
        const listaAsignaciones = (alumno as any).Asignacions || [];
        return listaAsignaciones.some((asig: any) => asig.materia_id.toString() === materiaSeleccionada);
    });

    const abrirModal = (alumno: Alumno, calificacionExistente?: any) => {
        setAlumnoSeleccionado(alumno);
        if (calificacionExistente) {
            setNota(calificacionExistente.nota);
            setObservaciones(calificacionExistente.observaciones || '');
        } else {
            setNota('');
            setObservaciones('');
        }
    };

    const handleGuardar = async (e: React.FormEvent) => {
        e.preventDefault();
        setGuardando(true);
        try {
            await api.post('/maestro/calificaciones', {
                alumno_id: alumnoSeleccionado?.id,
                materia_id: materiaSeleccionada,
                nota: parseFloat(nota),
                observaciones
            });
            
            
            showToast(`✅ Nota de ${alumnoSeleccionado?.nombre} guardada!`, 'success'); 

            setAlumnoSeleccionado(null);
            cargarDatos(); 
        } catch (err: any) {
            console.error(err);
            
            showToast(err.response?.data?.mensaje || 'Error al guardar la calificación.', 'danger');
        } finally {
            setGuardando(false);
        }
    };

    const nombreMateriaActual = materias.find(m => m.id.toString() === materiaSeleccionada)?.nombre;

    return (
        <div style={{ background: 'linear-gradient(135deg, #1c1f24 0%, #29313a 100%)', minHeight: '100vh', paddingBottom: '30px' }}>
            
            {/* --- NAVBAR OSCURO --- */}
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
                <div className="d-flex justify-content-between align-items-center mb-4 text-white">
                    <h2><i className="bi bi-book me-2 text-info"></i> Gestión de Calificaciones</h2>
                    <button className="btn btn-secondary btn-sm fw-bold" onClick={() => navigate('/')}>
                        <i className="bi bi-arrow-left me-2"></i> Volver
                    </button>
                </div>

                {loading ? <div className="text-center"><div className="spinner-border text-primary"></div></div> : (
                    <div className="row">
                       
                        
                        {/* --- COLUMNA IZQUIERDA: SELECTOR DE MATERIAS --- */}
                        <div className="col-md-3 mb-4">
                            <div className="card shadow-sm bg-dark border-info">
                                <div className="card-header bg-primary text-white">
                                    <i className="bi bi-list-ul me-2"></i> Mis Materias
                                </div>
                                <div className="list-group list-group-flush">
                                    {materias.map(m => (
                                        <button
                                            key={m.id}
                                            className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${materiaSeleccionada === m.id.toString() ? 'active bg-info text-dark fw-bold' : 'bg-dark text-white-50'}`}
                                            onClick={() => setMateriaSeleccionada(m.id.toString())}
                                        >
                                            {m.nombre}
                                            <i className={`bi ${materiaSeleccionada === m.id.toString() ? 'bi-caret-right-fill' : 'bi-chevron-right'}`}></i>
                                        </button>
                                    ))}
                                    {materias.length === 0 && <div className="p-3 text-muted">No tienes materias asignadas.</div>}
                                </div>
                            </div>
                        </div>

                        {/* --- COLUMNA DERECHA: LISTA DE ALUMNOS --- */}
                        <div className="col-md-9">
                            <div className="card shadow-sm bg-dark border-info">
                                <div className="card-header bg-dark border-bottom py-3">
                                    <h5 className="mb-0 text-white">
                                        <i className="bi bi-person-lines-fill me-2 text-info"></i> Alumnos de: <strong className="text-info">{nombreMateriaActual}</strong>
                                    </h5>
                                </div>
                                <div className="card-body p-0">
                                    <table className="table table-dark table-hover mb-0 align-middle">
                                        <thead className="table-secondary">
                                            <tr>
                                                <th>Matrícula</th>
                                                <th>Nombre</th>
                                                <th>Grupo</th>
                                                <th className="text-center">Nota</th>
                                                <th className="text-end">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {alumnosFiltrados.length > 0 ? alumnosFiltrados.map((alumno: any) => {
                                                const calificaciones = alumno.Calificacions || alumno.Calificaciones || [];
                                                const calif = calificaciones.find((c: any) => c.materia_id.toString() === materiaSeleccionada);

                                                return (
                                                    <tr key={alumno.id}>
                                                        <td><span className="badge bg-secondary">{alumno.matricula}</span></td>
                                                        <td className="fw-bold text-white">{alumno.nombre}</td>
                                                        <td>{alumno.grupo}</td>
                                                        <td className="text-center">
                                                            {calif ? (
                                                                <span className={`badge py-2 px-3 fs-6 ${parseFloat(calif.nota) >= 70 ? 'bg-success' : 'bg-danger'}`}>
                                                                    {calif.nota}
                                                                </span>
                                                            ) : (
                                                                <span className="badge bg-secondary text-white-50">Pendiente</span>
                                                            )}
                                                        </td>
                                                        <td className="text-end">
                                                            <button 
                                                                className={`btn btn-sm ${calif ? 'btn-outline-warning' : 'btn-info text-dark fw-bold'}`}
                                                                onClick={() => abrirModal(alumno, calif)}
                                                                title={calif ? "Editar Calificación" : "Asignar Calificación"}
                                                            >
                                                                {calif ? <><i className="bi bi-pencil-fill me-1"></i> Editar</> : <><i className="bi bi-plus-lg me-1"></i> Calificar</>}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            }) : (
                                                <tr>
                                                    <td colSpan={5} className="text-center p-5 text-white-50">
                                                        <i className="bi bi-people display-4 d-block mb-3"></i>
                                                        No hay alumnos inscritos en esta materia.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- MODAL --- */}
                {alumnoSeleccionado && (
                    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content bg-dark text-white border-info">
                                <div className={`modal-header ${nota ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
                                    <h5 className="modal-title fw-bold">
                                        {nota ? '✏️ Editar Calificación' : '📝 Nueva Calificación'}
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setAlumnoSeleccionado(null)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-4 p-3 bg-secondary rounded border border-info">
                                        <div className="d-flex justify-content-between">
                                            <strong>Alumno:</strong> <span>{alumnoSeleccionado.nombre}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mt-1">
                                            <strong>Materia:</strong> <span className="fw-bold text-info">{nombreMateriaActual}</span>
                                        </div>
                                    </div>

                                    <form onSubmit={handleGuardar}>
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Calificación (0 - 100)</label>
                                            <input 
                                                type="number" className="form-control form-control-lg text-center fw-bold bg-secondary text-white border-info"
                                                value={nota} onChange={(e) => setNota(e.target.value)}
                                                min="0" max="100" step="0.01" required autoFocus
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="form-label">Observaciones</label>
                                            <textarea 
                                                className="form-control bg-secondary text-white border-info" rows={2}
                                                value={observaciones} onChange={(e) => setObservaciones(e.target.value)}
                                            ></textarea>
                                        </div>
                                        <div className="d-flex justify-content-end gap-2">
                                            <button type="button" className="btn btn-secondary" onClick={() => setAlumnoSeleccionado(null)}>
                                                <i className="bi bi-x-circle me-1"></i> Cancelar
                                            </button>
                                            <button type="submit" className="btn btn-info fw-bold text-dark" disabled={guardando}>
                                                {guardando ? 'Guardando...' : <><i className="bi bi-save me-1"></i> Guardar</>}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};