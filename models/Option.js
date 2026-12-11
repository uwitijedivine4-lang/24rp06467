const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const Option = sequelize.define('Option', {
  OptionCode: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
  },
  OptionName: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  
  StudnetRegNumber: {
    type: DataTypes.STRING(50),
    allowNull: true,
    references: {
      model: 'Student',
      key: 'StudentRegNumber',
    },
  },
});

module.exports = Option;
