import { construirPDF, cargarImagen } from './pdf';
import { fechaLarga, num2, bs } from './formato';

const PERIODOS = { dia: 'Hoy', semana: 'Esta semana', mes: 'Este mes', todos: 'Todo el historial' };
export const nombrePeriodo = (p) => PERIODOS[p] || PERIODOS.todos;

// Catálogo para la clienta: con foto, nombre, tela, color y precio
export async function pdfCatalogo(productos, nombreCliente = '') {
    const imagenes = await Promise.all(productos.map(p => cargarImagen(p.imagen_url)));
    return construirPDF({
        titulo: 'Catálogo Oficial de Polleras',
        subtitulo: 'Elegancia paceña en cada vuelta',
        meta: [
            `Fecha de emisión: ${fechaLarga()}`,
            ...(nombreCliente ? [`Preparado para: ${nombreCliente}`] : []),
            `Total de modelos: ${productos.length}`
        ],
        columnas: ['Foto', 'Modelo', 'Tela', 'Color', 'Precio'],
        filas: productos.map(p => ['', p.nombre, p.tipo_tela, p.color_tela, bs(p.precio_base)]),
        imagenes,
        derecha: [4],
        anchos: { 0: 24, 4: 22 },
        resumen: [['Contacto', '+591 71234567']]
    });
}

// Reporte del dueño: productos habilitados
export async function pdfProductosHabilitados(productos, nombreDueno = '') {
    return construirPDF({
        titulo: 'Reporte de Productos Habilitados',
        subtitulo: 'Uso interno del dueño',
        meta: [`Fecha de emisión: ${fechaLarga()}`, ...(nombreDueno ? [`Emitido por: ${nombreDueno}`] : [])],
        columnas: ['Nº', 'Nombre', 'Tela', 'Color', 'Base', 'Metro', 'Vasta'],
        filas: productos.map((p, i) => [i + 1, p.nombre, p.tipo_tela, p.color_tela, num2(p.precio_base), num2(p.precio_metro), num2(p.precio_vasta)]),
        derecha: [4, 5, 6],
        anchos: { 0: 9 },
        resumen: [['Productos habilitados', productos.length]]
    });
}

// Reporte de ventas por periodo
export async function pdfVentas({ ventas, resumen, periodo }, nombreDueno = '') {
    const validas = ventas.filter(v => v.estado);
    return construirPDF({
        titulo: 'Reporte de Ventas',
        subtitulo: `Periodo: ${nombrePeriodo(periodo)}`,
        meta: [`Fecha de emisión: ${fechaLarga()}`, ...(nombreDueno ? [`Emitido por: ${nombreDueno}`] : [])],
        columnas: ['Fecha', 'Tipo', 'Descripción', 'Cant.', 'Total (Bs)'],
        filas: validas.map(v => [
            new Date(v.fecha).toLocaleDateString('es-BO', { timeZone: 'America/La_Paz' }),
            v.tipo === 'a_medida' ? 'A medida' : 'Directa',
            v.descripcion || '-', v.cantidad, num2(v.total)
        ]),
        derecha: [3, 4],
        anchos: { 0: 22, 1: 19, 3: 13, 4: 22 },
        resumen: [
            ['Ventas registradas', resumen.cantidad],
            ['Ingresos totales', bs(resumen.ingresosTotales)],
            ['Pedidos a medida', `${resumen.aMedida.cantidad} (${bs(resumen.aMedida.total)})`],
            ['Ventas directas', `${resumen.directas.cantidad} (${bs(resumen.directas.total)})`]
        ]
    });
}

// Reporte de telas más solicitadas
export async function pdfTelas({ telas, periodo }, nombreDueno = '') {
    return construirPDF({
        titulo: 'Telas más solicitadas',
        subtitulo: `Periodo: ${nombrePeriodo(periodo)}`,
        meta: [`Fecha de emisión: ${fechaLarga()}`, ...(nombreDueno ? [`Emitido por: ${nombreDueno}`] : [])],
        columnas: ['Pos.', 'Tipo de tela', 'Pedidos', 'Metros pedidos'],
        filas: telas.map((t, i) => [i + 1, t.tela, t.pedidos, t.metros]),
        derecha: [2, 3],
        anchos: { 0: 12 },
        resumen: [['Tipos de tela', telas.length], ['Total de pedidos', telas.reduce((s, t) => s + t.pedidos, 0)]]
    });
}
