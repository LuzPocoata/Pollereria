import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize('pollereria', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    define: { timestamps: false },
    logging: false
});

export const conectaDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('Conectando con MySQL - Base de datos pollereria');
        await sequelize.sync({ force: false });
        console.log('Modelos sincronizados');
    } catch (error) {
        console.log('Error de conexión:', error);
        process.exit(1);
    }
};