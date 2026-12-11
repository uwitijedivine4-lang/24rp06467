const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


 const Supervisor = sequelize.define('Supervisor', {
  SupervisorEmail: {
    type: DataTypes.STRING(150),
    primaryKey: true,
    allowNull: false,
  },
  SpervisorFirstName: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  SupervisorLastName: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  SpervisorPhoneNumber: {
    type: DataTypes.STRING(30),
    allowNull: false,
  },
  ProjectCode: {
    type: DataTypes.STRING(50),
    allowNull: true,
    references: {
      model: 'Project',
      key: 'ProjectCode',
    },
  },
});

module.exports = Supervisor;
