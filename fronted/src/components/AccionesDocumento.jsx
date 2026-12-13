import { useState } from 'react';
import { descargarPDF, imprimirPDF } from '../utils/pdf';

// Botones "Descargar PDF" e "Imprimir" (y "Excel" opcional).
// generarDoc: async () => jsPDF   |   excel: async () => void (opcional)
export default function AccionesDocumento({ generarDoc, nombreArchivo, excel, deshabilitado = false }) {
    const [ocupado, setOcupado] = useState(false);

    const ejecutar = async (accion) => {
        if (ocupado) return;
        setOcupado(true);
        try { await accion(); }
        catch (e) { console.error(e); alert('No se pudo generar el documento. Inténtalo de nuevo.'); }
        finally { setOcupado(false); }
    };

    const estilo = { width: 'auto', margin: 0, padding: '10px 18px' };
    return (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-green" style={estilo} disabled={ocupado || deshabilitado}
                onClick={() => ejecutar(async () => descargarPDF(await generarDoc(), nombreArchivo))}>
                ⬇️ Descargar PDF
            </button>
            <button className="btn btn-blue" style={estilo} disabled={ocupado || deshabilitado}
                onClick={() => ejecutar(async () => imprimirPDF(await generarDoc(), nombreArchivo))}>
                🖨️ Imprimir
            </button>
            {excel && (
                <button className="btn btn-gray" style={estilo} disabled={ocupado || deshabilitado} onClick={() => ejecutar(excel)}>
                    📊 Excel
                </button>
            )}
        </div>
    );
}
