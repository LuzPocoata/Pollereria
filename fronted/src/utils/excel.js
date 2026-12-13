// Exporta tablas a Excel (.xlsx). La librería se carga solo al exportar.
export async function exportarExcel(nombreArchivo, nombreHoja, columnas, filas) {
    const XLSX = await import('xlsx');
    const hoja = XLSX.utils.aoa_to_sheet([columnas, ...filas]);
    hoja['!cols'] = columnas.map((c, i) => ({
        wch: Math.min(Math.max(String(c).length, ...filas.map(f => String(f[i] ?? '').length)) + 2, 50)
    }));
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, nombreHoja.slice(0, 31));
    XLSX.writeFile(libro, nombreArchivo);
}
