import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Respaldo = sequelize.define('respaldos', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    fecha: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    },
    tipo: { 
        type: DataTypes.STRING(10), 
        allowNull: false 
    }, 
    resumen: { 
        type: DataTypes.JSONB, 
        allowNull: false 
    },
    contenido: { 
        type: DataTypes.JSONB, 
        allowNull: false 
    }
});
