import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const LogAcceso = sequelize.define('logs_acceso', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    usuario_id: { type: DataTypes.INTEGER, allowNull: true },
    ip: { type: DataTypes.STRING(45), allowNull: false },
    evento: { type: DataTypes.ENUM('ingreso', 'salida'), allowNull: false },
    browser: { type: DataTypes.STRING(100), allowNull: false },
    fecha_hora: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});