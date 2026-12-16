import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Usuario = sequelize.define('usuarios', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    nombre: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
    },
    email: { 
        type: DataTypes.STRING(100), 
        allowNull: false, 
        unique: true 
    },
    password: { 
        type: DataTypes.STRING(255), 
        allowNull: false 
    },
    rol: { 
        type: DataTypes.STRING(15), 
        defaultValue: 'cliente' 
    },
    celular: { 
        type: DataTypes.STRING(20), 
        allowNull: true, 
        unique: true 
    },
    cintura_habitual: { 
        type: DataTypes.DECIMAL(5, 2), 
        allowNull: true 
    },
    intentos_fallidos: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0 
    },
    bloqueado_hasta: { 
        type: DataTypes.DATE, 
        allowNull: true 
    },
    estado: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    },
    reset_token: { 
        type: DataTypes.STRING(255), 
        allowNull: true 
    },
    reset_intentos: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0 
    },
    reset_token_expira: { 
        type: DataTypes.DATE, 
        allowNull: true 
    }
});