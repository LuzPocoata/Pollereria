// Documentación OpenAPI 3 de la API. Se muestra con Scalar en /docs
const seg = [{ bearerAuth: [] }];
const ok = (descripcion = 'OK') => ({ 200: { description: descripcion } });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const periodo = { name: 'periodo', in: 'query', schema: { type: 'string', enum: ['dia', 'semana', 'mes', 'todos'] } };
const cuerpo = (props, requeridos = []) => ({
    required: true,
    content: { 'application/json': { schema: { type: 'object', required: requeridos, properties: props } } }
});
const s = (type, extra = {}) => ({ type, ...extra });

export const openapi = {
    openapi: '3.0.3',
    info: {
        title: 'API Pollería La Paz (SGP)',
        version: '1.0.0',
        description: 'Sistema de Gestión para Pollería. Roles: **cliente**, **dueno** y **programador**. ' +
            'Para probar los endpoints protegidos: inicia sesión en `POST /usuarios/login` y pega el token en *Authorize*.'
    },
    servers: [{ url: '/' }],
    tags: [
        { name: 'Usuarios', description: 'Registro, inicio de sesión, captcha, recuperación y log de acceso' },
        { name: 'Productos', description: 'Catálogo (CRUD con eliminación lógica)' },
        { name: 'Pedidos', description: 'Cotizaciones / pedidos de los clientes' },
        { name: 'Proveedores', description: 'Proveedores de telas (Dueño)' },
        { name: 'Ventas', description: 'Ventas y reportes (Dueño)' },
        { name: 'Programador', description: 'Estado del sistema, gestión de tablas, usuarios, bitácoras, módulos y respaldos' }
    ],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
    paths: {
        '/usuarios/captcha': { get: { tags: ['Usuarios'], summary: 'Genera un CAPTCHA (imagen + token firmado)', responses: ok() } },
        '/usuarios/login': { post: { tags: ['Usuarios'], summary: 'Inicia sesión con correo o celular (bloqueo tras 3 intentos fallidos)',
            requestBody: cuerpo({ identificador: s('string', { example: 'dueno@pollereria.com' }), password: s('string'), captchaEscrito: s('string'), captchaToken: s('string') }, ['identificador', 'password', 'captchaEscrito', 'captchaToken']),
            responses: { ...ok('Token JWT'), 401: { description: 'Contraseña incorrecta' }, 403: { description: 'Cuenta bloqueada temporalmente' } } } },
        '/usuarios/registrar': { post: { tags: ['Usuarios'], summary: 'Registra una clienta (contraseña fuerte, se guarda encriptada)',
            requestBody: cuerpo({ nombre: s('string'), email: s('string', { format: 'email' }), celular: s('string', { example: '71234567' }), cintura_habitual: s('number', { example: 70 }), password: s('string', { format: 'password' }) }, ['nombre', 'email', 'celular', 'password']),
            responses: { 201: { description: 'Registrada' }, 400: { description: 'Datos inválidos' } } } },
        '/usuarios/solicitar-recuperacion': { post: { tags: ['Usuarios'], summary: 'Envía un código de seguridad de 6 dígitos al correo (vence en 15 min)',
            requestBody: cuerpo({ email: s('string', { format: 'email' }) }, ['email']), responses: ok() } },
        '/usuarios/restablecer-password': { post: { tags: ['Usuarios'], summary: 'Cambia la contraseña con el código recibido por correo (5 intentos)',
            requestBody: cuerpo({ email: s('string', { format: 'email' }), codigo: s('string', { example: '123456' }), nuevaPassword: s('string', { format: 'password' }) }, ['email', 'codigo', 'nuevaPassword']), responses: ok() } },
        '/usuarios/logout': { post: { tags: ['Usuarios'], summary: 'Cierra sesión (registra la salida en el log)', security: seg, responses: ok() } },
        '/usuarios/logs': { get: { tags: ['Usuarios'], summary: 'Log de acceso: usuario, IP, evento, navegador, fecha y hora (solo Dueño)', security: seg,
            parameters: [{ name: 'evento', in: 'query', schema: { type: 'string', enum: ['ingreso', 'salida'] } }, { name: 'buscar', in: 'query', schema: { type: 'string' } }], responses: ok() } },

        '/productos': {
            get: { tags: ['Productos'], summary: 'Catálogo público (solo habilitados)', responses: ok() },
            post: { tags: ['Productos'], summary: 'Crea un producto (multipart, imagen opcional)', security: seg,
                requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['nombre', 'tipo_tela', 'color_tela', 'precio_base'], properties: { nombre: s('string'), tipo_tela: s('string'), color_tela: s('string'), descripcion: s('string'), precio_base: s('number'), imagen: s('string', { format: 'binary' }) } } } } },
                responses: { 201: { description: 'Creado' } } } },
        '/productos/todos': { get: { tags: ['Productos'], summary: 'Todos los productos, también inhabilitados (Dueño)', security: seg, responses: ok() } },
        '/productos/{id}': {
            patch: { tags: ['Productos'], summary: 'Edita un producto', security: seg, parameters: [idParam], responses: ok() },
            delete: { tags: ['Productos'], summary: 'Eliminación lógica: habilita / inhabilita', security: seg, parameters: [idParam], responses: ok() } },

        '/cotizaciones': { post: { tags: ['Pedidos'], summary: 'Cliente: envía un pedido ya confirmado (respeta el límite semanal)', security: seg,
            requestBody: cuerpo({ producto_id: s('integer'), metros: s('integer', { minimum: 6, maximum: 9 }), vastas: s('integer', { minimum: 10 }), alto_falda: s('number'), cintura: s('number'), cantidad_adornos: s('integer') }, ['producto_id', 'metros', 'vastas', 'alto_falda', 'cintura']),
            responses: { 201: { description: 'Pedido enviado' }, 409: { description: 'Límite semanal alcanzado' } } } },
        '/cotizaciones/mis-pedidos': { get: { tags: ['Pedidos'], summary: 'Cliente: historial de sus pedidos', security: seg, responses: ok() } },
        '/cotizaciones/{id}/cancelar': { patch: { tags: ['Pedidos'], summary: 'Cliente: cancela un pedido pendiente', security: seg, parameters: [idParam], responses: ok() } },
        '/cotizaciones/todos-pedidos': { get: { tags: ['Pedidos'], summary: 'Dueño: lista de pedidos filtrable por periodo', security: seg, parameters: [periodo], responses: ok() } },
        '/cotizaciones/{id}/estado': { patch: { tags: ['Pedidos'], summary: 'Dueño: cambia el estado (pendiente, en_proceso, entregado, cancelado)', security: seg, parameters: [idParam],
            requestBody: cuerpo({ estado: s('string', { enum: ['pendiente', 'en_proceso', 'entregado', 'cancelado'] }) }, ['estado']), responses: ok() } },
        '/cotizaciones/resumen-semanal': { get: { tags: ['Pedidos'], summary: 'Dueño: pedidos de la semana vs. límite', security: seg, responses: ok() } },
        '/cotizaciones/limite-semanal': { put: { tags: ['Pedidos'], summary: 'Dueño: configura el máximo de pedidos por semana', security: seg,
            requestBody: cuerpo({ limite: s('integer', { example: 15 }) }, ['limite']), responses: ok() } },
        '/cotizaciones/estadisticas': { get: { tags: ['Pedidos'], summary: 'Dueño: datos para los gráficos estadísticos', security: seg, responses: ok() } },

        '/proveedores': {
            get: { tags: ['Proveedores'], summary: 'Lista de proveedores', security: seg, responses: ok() },
            post: { tags: ['Proveedores'], summary: 'Registra un proveedor', security: seg,
                requestBody: cuerpo({ nombre: s('string'), contacto: s('string'), telefono: s('string'), tipos_tela: s('string'), precio_compra_metro: s('number'), tiempo_entrega_dias: s('integer') }, ['nombre', 'tipos_tela', 'precio_compra_metro', 'tiempo_entrega_dias']),
                responses: { 201: { description: 'Creado' } } } },
        '/proveedores/{id}': {
            patch: { tags: ['Proveedores'], summary: 'Edita un proveedor', security: seg, parameters: [idParam], responses: ok() },
            delete: { tags: ['Proveedores'], summary: 'Baja / reactivación lógica', security: seg, parameters: [idParam], responses: ok() } },

        '/ventas': { get: { tags: ['Ventas'], summary: 'Historial de ventas por periodo, ingresos y comparación a medida vs directa', security: seg, parameters: [periodo], responses: ok() } },
        '/ventas/telas': { get: { tags: ['Ventas'], summary: 'Reporte: telas más solicitadas', security: seg, parameters: [periodo], responses: ok() } },
        '/ventas/directa': { post: { tags: ['Ventas'], summary: 'Registra una venta directa en tienda', security: seg,
            requestBody: cuerpo({ producto_id: s('integer'), cantidad: s('integer'), total: s('number') }, ['producto_id']), responses: { 201: { description: 'Registrada' } } } },
        '/ventas/{id}': { delete: { tags: ['Ventas'], summary: 'Anula / restaura una venta directa', security: seg, parameters: [idParam], responses: ok() } },


        '/usuarios/registrar-tecnico': { post: { tags: ['Usuarios'], summary: 'Registro de una cuenta de Programador (requiere código técnico y CAPTCHA)',
            requestBody: cuerpo({ nombre: s('string'), email: s('string', { format: 'email' }), celular: s('string'), password: s('string', { format: 'password' }), codigoTecnico: s('string'), captchaEscrito: s('string'), captchaToken: s('string') }, ['nombre', 'email', 'password', 'codigoTecnico', 'captchaEscrito', 'captchaToken']),
            responses: { 201: { description: 'Creada' }, 403: { description: 'Código técnico incorrecto' }, 503: { description: 'Registro técnico no habilitado' } } } },
        '/telas': { get: { tags: ['Productos'], summary: 'Tipos de tela activos (Dueño y Programador)', security: seg, responses: ok() } },
        '/programador/actividad': { get: { tags: ['Programador'], summary: 'Bitácora de actividad: quién hizo qué', security: seg,
            parameters: [{ name: 'entidad', in: 'query', schema: { type: 'string' } }, { name: 'accion', in: 'query', schema: { type: 'string' } }, { name: 'buscar', in: 'query', schema: { type: 'string' } }], responses: ok() } },
        '/programador/modulos': { get: { tags: ['Programador'], summary: 'Módulos del backend: versión instalada vs. última disponible en npm', security: seg, responses: ok() } },
        '/programador/tablas/{tabla}': {
            get: { tags: ['Programador'], summary: 'Lista paginada de una tabla (usuarios, productos, telas, cotizaciones, proveedores, ventas)', security: seg,
                parameters: [{ name: 'tabla', in: 'path', required: true, schema: { type: 'string', enum: ['usuarios', 'productos', 'telas', 'cotizaciones', 'proveedores', 'ventas'] } }, { name: 'pagina', in: 'query', schema: { type: 'integer' } }, { name: 'buscar', in: 'query', schema: { type: 'string' } }], responses: ok() },
            post: { tags: ['Programador'], summary: 'Crea un registro (productos, telas, proveedores)', security: seg, parameters: [{ name: 'tabla', in: 'path', required: true, schema: { type: 'string' } }], responses: { 201: { description: 'Creado' } } } },
        '/programador/tablas/{tabla}/{id}': {
            patch: { tags: ['Programador'], summary: 'Edita campos permitidos de un registro', security: seg, parameters: [{ name: 'tabla', in: 'path', required: true, schema: { type: 'string' } }, idParam], responses: ok() },
            delete: { tags: ['Programador'], summary: 'Eliminación lógica: habilita / inhabilita el registro', security: seg, parameters: [{ name: 'tabla', in: 'path', required: true, schema: { type: 'string' } }, idParam], responses: ok() } },
        '/programador/tablas/{tabla}/exportar': { get: { tags: ['Programador'], summary: 'Exporta la tabla en CSV', security: seg, parameters: [{ name: 'tabla', in: 'path', required: true, schema: { type: 'string' } }], responses: ok() } },
        '/programador/usuarios': { post: { tags: ['Programador'], summary: 'Crea una cuenta de cualquier rol', security: seg,
            requestBody: cuerpo({ nombre: s('string'), email: s('string'), celular: s('string'), rol: s('string', { enum: ['cliente', 'dueno', 'programador'] }), password: s('string') }, ['nombre', 'email', 'rol', 'password']), responses: { 201: { description: 'Creado' } } } },
        '/programador/usuarios/{id}/desbloquear': { post: { tags: ['Programador'], summary: 'Quita el bloqueo por intentos fallidos', security: seg, parameters: [idParam], responses: ok() } },
        '/programador/usuarios/{id}/password': { post: { tags: ['Programador'], summary: 'Cambia la contraseña de un usuario', security: seg, parameters: [idParam],
            requestBody: cuerpo({ password: s('string', { format: 'password' }) }, ['password']), responses: ok() } },
        '/programador/estado': { get: { tags: ['Programador'], summary: 'Estado del servidor, tablas y módulos', security: seg, responses: ok() } },
        '/programador/errores': {
            get: { tags: ['Programador'], summary: 'Bitácora de errores del sistema', security: seg, responses: ok() },
            delete: { tags: ['Programador'], summary: 'Limpia la bitácora de errores', security: seg, responses: ok() } },
        '/programador/respaldos': {
            get: { tags: ['Programador'], summary: 'Lista de respaldos', security: seg, responses: ok() },
            post: { tags: ['Programador'], summary: 'Crea un respaldo manual', security: seg, responses: { 201: { description: 'Creado' } } } },
        '/programador/respaldos/{id}/descargar': { get: { tags: ['Programador'], summary: 'Descarga un respaldo en JSON', security: seg, parameters: [idParam], responses: ok() } }
    }
};
