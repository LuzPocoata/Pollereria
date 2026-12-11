import swaggerJSDoc from 'swagger-jsdoc';
const options = {
    definition: {
        openapi: '3.0.0',
        info: { title: 'API Pollería', version: '1.0.0', description: 'API para gestión de pollería' },
        servers: [{ url: 'http://localhost:3001' }],
    },
    apis: ['./rutas/*.js'],
};
export const swaggerSpec = swaggerJSDoc(options);