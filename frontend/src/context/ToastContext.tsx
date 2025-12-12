import React, { createContext, useState, useContext, type ReactNode, type FC } from 'react'; 

// 1. Definir la forma del Contexto
interface ToastContextType {
    showToast: (message: string, type: 'success' | 'danger' | 'info') => void;
}

// 2. Crear el Contexto
const ToastContext = createContext<ToastContextType | undefined>(undefined);

// 3. Definir la forma de los mensajes
interface ToastMessage {
    id: number;
    message: string;
    type: 'success' | 'danger' | 'info';
}

// 4. Componente Proveedor
interface ToastProviderProps {
    children: ReactNode;
}

export const ToastProvider: FC<ToastProviderProps> = ({ children }) => { 
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const showToast = (message: string, type: 'success' | 'danger' | 'info') => {
        const id = Date.now();
        const newToast = { id, message, type };
        
        // Agregar el nuevo mensaje
        setToasts((prevToasts) => [...prevToasts, newToast]);

        // Eliminar el mensaje después de 4 segundos
        setTimeout(() => {
            setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
        }, 4000);
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            
            {/* 5. Contenedor Visual de Toasts (Bottom-Right) */}
            <div 
                style={{ 
                    position: 'fixed', 
                    bottom: '20px', 
                    right: '20px', 
                    zIndex: 1050 
                }}
                aria-live="polite"
                aria-atomic="true"
            >
                {toasts.map((toast) => (
                    <div 
                        key={toast.id}
                        className={`alert alert-dismissible fade show mb-2 fw-bold text-dark`}
                        // Estilos específicos para la estética oscura
                        style={{
                            minWidth: '250px',
                            backgroundColor: toast.type === 'success' ? '#28a745' : 
                                             toast.type === 'danger' ? '#dc3545' : 
                                             '#17a2b8',
                            color: 'white' 
                        }}
                    >
                        {toast.message}
                        <button 
                            type="button" 
                            className="btn-close" 
                            data-bs-dismiss="alert" 
                            aria-label="Close"
                            onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                        ></button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

// 6. Hook personalizado para usar el contexto
export const useToast = () => {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast debe ser usado dentro de un ToastProvider');
    }
    return context;
};