import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Venta = sequelize.define('ventas', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    tipo: { 
        type: DataTypes.STRING(10), 
        allowNull: false 
    }, 
    cotizacion_id: { 
        type: DataTypes.INTEGER, 
        allowNull: true, 
        unique: true 
    },
    producto_id: { 
        type: DataTypes.INTEGER, 
        allowNull: true 
    },
    descripcion: { 
        type: DataTypes.STRING(200) 
    },
    cantidad: { 
        type: DataTypes.INTEGER, 
        defaultValue: 1 
    },
    total: { 
        type: DataTypes.DECIMAL(10, 2), 
        allowNull: false 
    },
    fecha: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    },
    estado: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    }
});
