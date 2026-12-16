import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Configuracion = sequelize.define('configuracion', {
    clave: { 
        type: DataTypes.STRING(50), 
        primaryKey: true 
    },
    valor: { 
        type: DataTypes.STRING(200), 
        allowNull: false 
    }
});
