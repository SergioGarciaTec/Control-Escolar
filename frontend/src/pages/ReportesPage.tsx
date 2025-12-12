import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

interface ReporteData {
    id: number;
    nota: string;
    observaciones: string;
    updated_at: string;
    Alumno?: { nombre: string; matricula: string; grupo: string }; 
    datosMateria?: { id: number; nombre: string; codigo: string }; 
    Materia?: { id: number; nombre: string; codigo: string }; 
    Usuario?: { nombre: string }; 
    alumno_id: number;
    materia_id?: number;
}

export const ReportesPage = () => {
    const navigate = useNavigate();
    const { showToast } = useToast(); 
    
    const usuarioData = localStorage.getItem('usuario');
    const usuario = usuarioData ? JSON.parse(usuarioData) : null;
    
    const [reportesOriginal, setReportesOriginal] = useState<ReporteData[]>([]);
    const [reportesFiltrados, setReportesFiltrados] = useState<ReporteData[]>([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Estados para el filtro de Grupo
    const [gruposUnicos, setGruposUnicos] = useState<string[]>([]);
    const [grupoSeleccionado, setGrupoSeleccionado] = useState('');

    const [editandoItem, setEditandoItem] = useState<ReporteData | null>(null);
    const [notaEdit, setNotaEdit] = useState('');
    const [observacionesEdit, setObservacionesEdit] = useState('');
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        cargarReportes();
        cargarGruposUnicos();
    }, []);
    
    // Aplicar filtro cada vez que cambie la lista original o el grupo seleccionado
    useEffect(() => {
        if (grupoSeleccionado === '' || grupoSeleccionado === 'Todos') {
            setReportesFiltrados(reportesOriginal);
        } else {
            const filtrados = reportesOriginal.filter(r => 
                r.Alumno?.grupo === grupoSeleccionado
            );
            setReportesFiltrados(filtrados);
        }
    }, [grupoSeleccionado, reportesOriginal]);


    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    const cargarGruposUnicos = async () => {
        try {
             const resGrupos = await api.get('/controlescolar/grupos');
             setGruposUnicos(resGrupos.data);
        } catch (error) {
             console.error("Error al cargar grupos", error);
        }
    };


    const cargarReportes = async () => {
        try {
            const response = await api.get('/controlescolar/reporte');
            setReportesOriginal(response.data);
        } catch (err) {
            setError('Error al cargar el reporte global.');
            showToast('Error al cargar reporte. Consulte la consola.', 'danger');
        } finally {
            setLoading(false);
        }
    };

    const handleEliminar = async (id: number) => {
        if (!window.confirm('⚠️ ¿Estás seguro de ELIMINAR esta calificación?')) return;

        try {
            await api.delete(`/controlescolar/calificaciones/${id}`);
            cargarReportes(); 
            showToast('🗑️ Calificación eliminada correctamente.', 'info'); 

        } catch (err) {
            showToast('Error al eliminar la calificación.', 'danger');
        }
    };

    const abrirModalEdicion = (item: ReporteData) => {
        setEditandoItem(item);
        setNotaEdit(item.nota);
        setObservacionesEdit(item.observaciones || '');
    };

    const cerrarModal = () => {
        setEditandoItem(null);
    };

    const handleGuardarEdicion = async (e: React.FormEvent) => {
        e.preventDefault();
        const materiaId = editandoItem?.datosMateria?.id || editandoItem?.Materia?.id;
        
        if (!editandoItem || !materiaId) return; 
        
        setGuardando(true);

        try {
            // Reutilizamos el endpoint del Maestro para editar/crear
            await api.post('/maestro/calificaciones', {
                alumno_id: editandoItem.alumno_id,
                materia_id: materiaId,
                nota: parseFloat(notaEdit),
                observaciones: observacionesEdit
            });
            
            showToast('✅ Calificación corregida correctamente.', 'success');
            
            cerrarModal();
            cargarReportes(); 
        } catch (err) {
            showToast('Error al guardar la edición.', 'danger');
        } finally {
            setGuardando(false);
        }
    };

    const getMateria = (item: ReporteData) => item.datosMateria || item.Materia;
    const getAlumno = (item: ReporteData) => item.Alumno;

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
                {/* HEADER Y FILTRO */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="text-white fw-light"><i className="bi bi-bar-chart-line-fill me-2 text-info"></i> Reporte Global</h2>
                    </div>

                    <div className='d-flex align-items-center'>
                         {/* ⚠️ FILTRO POR GRUPO */}
                        <div style={{width: '200px'}} className='me-4'>
                            <select 
                                className="form-select bg-dark text-white border-info"
                                value={grupoSeleccionado}
                                onChange={e => setGrupoSeleccionado(e.target.value)}
                            >
                                <option value="">Todos los Grupos</option>
                                {gruposUnicos.map((grupo, index) => (
                                    <option key={index} value={grupo}>{grupo}</option>
                                ))}
                            </select>
                        </div>
                        <button className="btn btn-secondary btn-sm fw-bold" onClick={() => navigate('/')}>
                            <i className="bi bi-arrow-left me-2"></i> Volver
                        </button>
                    </div>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                {loading ? (
                    <div className="text-center mt-5"><div className="spinner-border text-info" role="status"></div></div>
                ) : (
                    <div className="card shadow-lg border-info" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                        <div className="card-body p-0">
                            <table className="table table-dark table-hover mb-0 align-middle">
                                <thead className="bg-dark text-info">
                                    <tr>
                                        <th>Folio</th>
                                        <th>Alumno</th>
                                        <th>Grupo</th> 
                                        <th>Materia</th>
                                        <th className="text-center">Calificación</th>
                                        <th>Maestro</th>
                                        <th className="text-end">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportesFiltrados.map((item) => (
                                        <tr key={item.id}>
                                            <td><span className="badge bg-secondary">#{item.id}</span></td>
                                            <td className="text-white">
                                                <div className="fw-bold">{getAlumno(item)?.nombre || 'Sin nombre'}</div>
                                                <small className="text-info">{getAlumno(item)?.matricula}</small>
                                            </td>
                                            <td><span className="badge bg-info text-dark">{getAlumno(item)?.grupo || 'N/A'}</span></td>
                                            <td className="text-white">
                                                {getMateria(item)?.nombre || 'Materia desconocida'}
                                            </td>
                                            <td className="text-center">
                                                <span className={`badge py-2 px-3 fs-6 fw-bold ${parseFloat(item.nota) >= 70 ? 'bg-success' : 'bg-danger'}`}>
                                                    {item.nota}
                                                </span>
                                            </td>
                                            <td className="text-white-50 fst-italic">
                                                {item.Usuario?.nombre || 'Desconocido'}
                                            </td>
                                            <td className="text-end">
                                                <button 
                                                    className="btn btn-sm btn-outline-info me-2"
                                                    onClick={() => abrirModalEdicion(item)}
                                                    title="Corregir Calificación"
                                                >
                                                    <i className="bi bi-pencil-fill"></i>
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleEliminar(item.id)}
                                                    title="Eliminar (Soft Delete)"
                                                >
                                                    <i className="bi bi-trash-fill"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {reportesFiltrados.length === 0 && (
                                        <tr><td colSpan={7} className="text-center p-5 text-white-50">No hay calificaciones registradas o no coinciden con el filtro.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* --- MODAL DE EDICIÓN --- */}
                {editandoItem && (
                    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content bg-dark text-white border-info">
                                <div className="modal-header bg-info text-dark border-secondary">
                                    <h5 className="modal-title fw-bold">✏️ Corregir Calificación</h5>
                                    <button type="button" className="btn-close" onClick={cerrarModal}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-4 p-3 bg-secondary rounded border border-info">
                                        <div className="d-flex justify-content-between">
                                            <strong>Alumno:</strong> <span>{getAlumno(editandoItem)?.nombre}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mt-1">
                                            <strong>Materia:</strong> <span className="fw-bold text-info">{getMateria(editandoItem)?.nombre}</span>
                                        </div>
                                    </div>
                                    
                                    <form onSubmit={handleGuardarEdicion}>
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Nueva Calificación</label>
                                            <input 
                                                type="number" 
                                                className="form-control form-control-lg text-center fw-bold bg-dark text-white border-info"
                                                value={notaEdit}
                                                onChange={(e) => setNotaEdit(e.target.value)}
                                                min="0" max="100" step="0.01"
                                                required
                                                autoFocus
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="form-label">Observaciones (Motivo del cambio)</label>
                                            <textarea 
                                                className="form-control bg-dark text-white border-info"
                                                rows={2}
                                                value={observacionesEdit}
                                                onChange={(e) => setObservacionesEdit(e.target.value)}
                                            ></textarea>
                                        </div>
                                        <div className="d-flex justify-content-end gap-2">
                                            <button type="button" className="btn btn-secondary" onClick={cerrarModal}>Cancelar</button>
                                            <button type="submit" className="btn btn-info fw-bold text-dark" disabled={guardando}>
                                                {guardando ? 'Guardando...' : <><i className="bi bi-save me-1"></i> Guardar Cambios</>}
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