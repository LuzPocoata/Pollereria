import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Bitacora = sequelize.define('bitacora', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, autoIncrement: true 
    },
    fecha: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    },
    usuario_id: { 
        type: DataTypes.INTEGER 
    },
    usuario: { 
        type: DataTypes.STRING(100) 
    },
    rol: { 
        type: DataTypes.STRING(15) 
    },
    accion: { 
        type: DataTypes.STRING(40), 
        allowNull: false 
    },
    entidad: { 
        type: DataTypes.STRING(30), 
        allowNull: false 
    },
    entidad_id: { 
        type: DataTypes.INTEGER 
    },
    detalle: { 
        type: DataTypes.TEXT 
    },
    ip: { 
        type: DataTypes.STRING(45) 
    }
});
