import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const LogError = sequelize.define('logs_errores', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    fecha: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    },
    metodo: { 
        type: DataTypes.STRING(10) 
    },
    ruta: { 
        type: DataTypes.STRING(255) 
    },
    estado_http: { 
        type: DataTypes.INTEGER 
    },
    mensaje: { 
        type: DataTypes.TEXT, 
        allowNull: false 
    },
    usuario_id: { 
        type: DataTypes.INTEGER 
    }
});
