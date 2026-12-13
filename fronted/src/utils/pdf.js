// Generación de PDF reales (descargar / imprimir) con jsPDF + autoTable.
// Se cargan bajo demanda para no hacer pesado el sitio.

const AZUL = [0, 86, 179];
const VERDE = [40, 167, 69];
// Márgenes de la hoja A4 en mm (superior, derecho, inferior, izquierdo)
const M = { top: 40, right: 25, bottom: 25, left: 40 };

// Convierte una imagen (ruta o data URL) en JPEG pequeño para insertarla en el PDF
export const cargarImagen = (url) => new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        const max = 260;
        const escala = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * escala);
        c.height = Math.round(img.height * escala);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve({ data: c.toDataURL('image/jpeg', 0.8), w: c.width, h: c.height });
    };
    img.onerror = () => resolve(null);
    img.src = url;
});

/**
 * Construye el documento.
 * opciones: { titulo, subtitulo, meta: ['línea', ...], columnas: [...], filas: [[...]],
 *             derecha: [índices de columnas numéricas], anchos: {indice: mm},
 *             imagenes: [imagen|null por fila] (se dibujan en la columna 0), resumen: [['Etiqueta','Valor']] }
 */
export async function construirPDF(opciones) {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
    const { titulo, subtitulo, meta = [], columnas, filas, derecha = [], anchos = {}, imagenes = null, resumen = [] } = opciones;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const ancho = doc.internal.pageSize.getWidth();
    const alto = doc.internal.pageSize.getHeight();

    // Título y datos (solo primera página)
    let y = M.top;
    doc.setTextColor(...AZUL).setFont('times', 'bold').setFontSize(18).text(titulo, M.left, y);
    y += 7;
    if (subtitulo) {
        doc.setTextColor(60).setFont('times', 'italic').setFontSize(12).text(subtitulo, M.left, y);
        y += 6;
    }
    doc.setTextColor(0).setFont('times', 'normal').setFontSize(11);
    meta.forEach((linea) => { doc.text(linea, M.left, y); y += 5.5; });
    y += 3;

    const columnStyles = {};
    derecha.forEach((i) => { columnStyles[i] = { halign: 'right' }; });
    Object.entries(anchos).forEach(([i, w]) => { columnStyles[i] = { ...(columnStyles[i] || {}), cellWidth: w }; });

    autoTable(doc, {
        startY: y,
        head: [columnas],
        body: filas,
        margin: { top: M.top, right: M.right, bottom: M.bottom, left: M.left },
        styles: { font: 'times', fontSize: 10, cellPadding: 2, textColor: 0, lineColor: [190, 190, 190], lineWidth: 0.2, valign: 'middle' },
        bodyStyles: { minCellHeight: imagenes ? 26 : 0 }, // alto para las fotos solo en las filas, no en el encabezado
        rowPageBreak: 'avoid', // una fila nunca se parte entre dos hojas
        headStyles: { fillColor: AZUL, textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [244, 247, 252] },
        columnStyles,
        didDrawCell: (d) => {
            if (!imagenes || d.section !== 'body' || d.column.index !== 0) return;
            const img = imagenes[d.row.index];
            if (!img) return;
            const maxW = d.cell.width - 3, maxH = d.cell.height - 3;
            const esc = Math.min(maxW / img.w, maxH / img.h);
            const w = img.w * esc, h = img.h * esc;
            doc.addImage(img.data, 'JPEG', d.cell.x + (d.cell.width - w) / 2, d.cell.y + (d.cell.height - h) / 2, w, h);
        }
    });

    // Resumen al final de la tabla
    if (resumen.length) {
        let yy = doc.lastAutoTable.finalY + 8;
        if (yy > alto - M.bottom - resumen.length * 6) { doc.addPage(); yy = M.top; }
        doc.setFont('times', 'bold').setFontSize(12).setTextColor(...AZUL).text('Resumen', M.left, yy);
        yy += 6;
        doc.setTextColor(0).setFontSize(11);
        resumen.forEach(([k, v]) => {
            doc.setFont('times', 'bold').text(`${k}:`, M.left, yy);
            doc.setFont('times', 'normal').text(String(v), M.left + 55, yy);
            yy += 5.5;
        });
    }

    // Encabezado y pie en todas las páginas
    const paginas = doc.getNumberOfPages();
    const generado = new Date().toLocaleString('es-BO', { timeZone: 'America/La_Paz', hour12: false });
    for (let i = 1; i <= paginas; i++) {
        doc.setPage(i);
        doc.setFillColor(...AZUL).rect(0, 0, ancho, 12, 'F');
        doc.setFillColor(...VERDE).rect(0, 12, ancho, 2, 'F');
        doc.setTextColor(255).setFont('times', 'bold').setFontSize(13).text('POLLERÍA LA PAZ', M.left, 8);
        doc.setFont('times', 'normal').setFontSize(9).text('Elegancia paceña en cada vuelta', ancho - M.right, 8, { align: 'right' });

        doc.setDrawColor(190).line(M.left, alto - 18, ancho - M.right, alto - 18);
        doc.setTextColor(90).setFontSize(9).text(`Generado el ${generado}`, M.left, alto - 13);
        doc.text(`Página ${i} de ${paginas}`, ancho - M.right, alto - 13, { align: 'right' });
    }
    return doc;
}

// ---- Invocaciones: descargar e imprimir ----
export const descargarPDF = (doc, nombreArchivo) => doc.save(nombreArchivo);

// Imprime en la MISMA página: el PDF se carga en un marco oculto y se abre el cuadro de impresión.
// Si el navegador no permite imprimir así (algunos celulares), se descarga el PDF.
export const imprimirPDF = (doc, nombreArchivo = 'documento.pdf') => new Promise((resolve) => {
    const url = doc.output('bloburl');
    const marco = document.createElement('iframe');
    marco.setAttribute('aria-hidden', 'true');
    marco.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';

    const limpiar = () => { marco.remove(); URL.revokeObjectURL(url); };

    marco.onload = () => {
        try {
            marco.contentWindow.focus();
            marco.contentWindow.print();
        } catch {
            doc.save(nombreArchivo);
            alert('Tu navegador no permite imprimir directamente. Se descargó el PDF para que lo imprimas.');
        }
        setTimeout(limpiar, 120000); // se retira del documento un rato después
        resolve();
    };
    marco.src = url;
    document.body.appendChild(marco);
});
