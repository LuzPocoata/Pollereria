import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Proveedor = sequelize.define('proveedores', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    nombre: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
    },
    contacto: { 
        type: DataTypes.STRING(100) 
    },
    telefono: { 
        type: DataTypes.STRING(20) 
    },
    tipos_tela: { 
        type: DataTypes.STRING(200), 
        allowNull: false 
    },
    precio_compra_metro: { 
        type: DataTypes.DECIMAL(10, 2), 
        allowNull: false 
    },
    tiempo_entrega_dias: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    estado: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    }
});
