const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const ProjectMessage = sequelize.define('ProjectMessage', {
  MessageId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  ProjectCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: 'Project',
      key: 'ProjectCode',
    },
  },
  SenderRole: {
    type: DataTypes.ENUM('Student', 'Supervisor'),
    allowNull: false,
  },
  SenderName: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  MessageText: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  SentAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = ProjectMessage;
