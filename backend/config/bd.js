import { Sequelize } from 'sequelize';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
    console.error('Falta la variable de entorno DATABASE_URL');
}

export const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://invalido', {
    dialect: 'postgres',
    dialectModule: pg,
    define: { timestamps: false, freezeTableName: true },
    logging: false,
    pool: { max: 3, min: 0, idle: 10000, acquire: 30000 },
    // SSL obligatorio con Supabase; se omite solo para una base local
    dialectOptions: /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL || '')
        ? {}
        : { ssl: { require: true, rejectUnauthorized: false } }
});
