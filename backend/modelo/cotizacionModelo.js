import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Cotizacion = sequelize.define('cotizaciones', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    usuario_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    producto_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    metros: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    vastas: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    alto_falda: { 
        type: DataTypes.DECIMAL(5, 2), 
        allowNull: false 
    },
    cintura: { 
        type: DataTypes.DECIMAL(5, 2), 
        allowNull: false 
    },
    cantidad_adornos: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0 
    },
    total: { 
        type: DataTypes.DECIMAL(10, 2), 
        allowNull: false 
    },
    estado: { 
        type: DataTypes.STRING(15), 
        defaultValue: 'pendiente' 
    },
    fecha: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    }
});