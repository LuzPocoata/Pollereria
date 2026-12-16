import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Tela = sequelize.define('telas', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    nombre: { 
        type: DataTypes.STRING(50), 
        allowNull: false, 
        unique: true 
    },
    descripcion: { 
        type: DataTypes.STRING(200) 
    },
    estado: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    }
});
