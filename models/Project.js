const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define('Project', {
  ProjectCode: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
  },
  ProjectName: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  ProjectProblems: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  ProjectSolutions: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  ProjectAbstract: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  ProjectDissertation: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: 'Pending submission',
  },
  ProjectSourceCodes: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: 'Pending submission',
  },
  OptionCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: 'Option',
      key: 'OptionCode',
    },
  },

  StudentRegNumber: {
    type: DataTypes.STRING(50),
    allowNull: true,
    references: {
      model: 'Student',
      key: 'StudentRegNumber',
    },
  },

  ProjectStatus: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Completed'),
    allowNull: false,
    defaultValue: 'Pending',
  },
});

module.exports = Project;
