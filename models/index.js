const { sequelize } = require('../config/database');
const Student = require('./Student');
const Option = require('./Option');
const Department = require('./Department');
const Project = require('./Project');
const Supervisor = require('./Supervisor');
const ProjectMessage = require('./ProjectMessage');


Student.hasMany(Option, { foreignKey: 'StudnetRegNumber', sourceKey: 'StudentRegNumber' });
Option.belongsTo(Student, { foreignKey: 'StudnetRegNumber', targetKey: 'StudentRegNumber' });


Option.hasMany(Department, { foreignKey: 'OptionCode', sourceKey: 'OptionCode' });
Department.belongsTo(Option, { foreignKey: 'OptionCode', targetKey: 'OptionCode' });


Option.hasMany(Project, { foreignKey: 'OptionCode', sourceKey: 'OptionCode' });
Project.belongsTo(Option, { foreignKey: 'OptionCode', targetKey: 'OptionCode' });


Student.hasMany(Project, { foreignKey: 'StudentRegNumber', sourceKey: 'StudentRegNumber' });
Project.belongsTo(Student, { foreignKey: 'StudentRegNumber', targetKey: 'StudentRegNumber' });


Project.hasOne(Supervisor, { foreignKey: 'ProjectCode', sourceKey: 'ProjectCode' });
Supervisor.belongsTo(Project, { foreignKey: 'ProjectCode', targetKey: 'ProjectCode' });


Project.hasMany(ProjectMessage, {
  foreignKey: 'ProjectCode',
  sourceKey: 'ProjectCode',
  onDelete: 'CASCADE',
});
ProjectMessage.belongsTo(Project, { foreignKey: 'ProjectCode', targetKey: 'ProjectCode' });

module.exports = {
  sequelize,
  Student,
  Option,
  Department,
  Project,
  Supervisor,
  ProjectMessage,
};
