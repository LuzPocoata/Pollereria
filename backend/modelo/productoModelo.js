import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Producto = sequelize.define('productos', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    nombre: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
    },
    tipo_tela: { 
        type: DataTypes.STRING(50), 
        allowNull: false 
    },
    color_tela: { 
        type: DataTypes.STRING(50), 
        allowNull: false 
    },
    imagen_url: { 
        type: DataTypes.TEXT 
    },
    descripcion: { 
        type: DataTypes.TEXT 
    },
    precio_base: { 
        type: DataTypes.DECIMAL(10, 2), 
        allowNull: false 
    },
    precio_metro: { 
        type: DataTypes.DECIMAL(10, 2), 
        defaultValue: 30.00 
    },
    precio_vasta: { 
        type: DataTypes.DECIMAL(10, 2), 
        defaultValue: 10.00 
    },
    estado: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    }
});