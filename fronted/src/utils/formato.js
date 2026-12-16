const ZONA = 'America/La_Paz';
export const fechaHora = (f) => new Date(f).toLocaleString('es-BO', { timeZone: ZONA, hour12: false, dateStyle: 'short', timeStyle: 'medium' });
export const fechaCorta = (f) => new Date(f).toLocaleDateString('es-BO', { timeZone: ZONA, day: '2-digit', month: '2-digit', year: 'numeric' });
export const fechaLarga = (f = new Date()) => new Date(f).toLocaleDateString('es-BO', { timeZone: ZONA, day: '2-digit', month: 'long', year: 'numeric' });
export const bs = (n) => `Bs ${Number(n || 0).toFixed(2)}`;
export const num2 = (n) => Number(n || 0).toFixed(2);

export const ESTADOS_PEDIDO = {
    pendiente: { 
        texto: 'Pendiente', 
        color: '#ffc107', 
        texto_color: '#333' 
    },
    en_proceso: { 
        texto: 'En proceso', 
        color: '#17a2b8', 
        texto_color: '#fff' 
    },
    entregado: { 
        texto: 'Entregado', 
        color: '#28a745', 
        texto_color: '#fff' 
    },
    cancelado: { 
        texto: 'Cancelado', 
        color: '#dc3545', 
        texto_color: '#fff' 
    }
};
