const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const Department = sequelize.define('Department', {
  DepartmentCode: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
  },
  DepartmentName: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  OptionCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: 'Option',
      key: 'OptionCode',
    },
  },
});

module.exports = Department;
