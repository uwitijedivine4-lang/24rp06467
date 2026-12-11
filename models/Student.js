const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Student = sequelize.define('Student', {
  StudentRegNumber: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
  },
  StudentFirstName: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  StudentLastName: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  StudentGender: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  StudentEmail: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
  },
  StudentPhoneNumber: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
  },
  
  Password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
});

module.exports = Student;
