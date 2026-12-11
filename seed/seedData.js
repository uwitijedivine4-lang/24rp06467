const { Option, Department, Project } = require('../models');

/**
 * Inserts sample Options, Departments, and Completed Projects on first startup
 * so the portal is ready to use immediately (including duplicate project search).
 */
async function seedInitialData() {
  const existingOptionsCount = await Option.count();
  if (existingOptionsCount > 0) {
    return;
  }

  // 1. Create sample Options (Academic Programs)
  await Option.bulkCreate([
    { OptionCode: 'OPT-IT', OptionName: 'Information Technology', StudnetRegNumber: null },
    { OptionCode: 'OPT-ET', OptionName: 'Electronics & Telecommunication', StudnetRegNumber: null },
    { OptionCode: 'OPT-CE', OptionName: 'Civil Engineering', StudnetRegNumber: null },
    { OptionCode: 'OPT-HM', OptionName: 'Hospitality Management', StudnetRegNumber: null },
  ]);

  // 2. Create sample Departments linked to Options
  await Department.bulkCreate([
    { DepartmentCode: 'DEPT-ICT', DepartmentName: 'ICT Department', OptionCode: 'OPT-IT' },
    { DepartmentCode: 'DEPT-EEE', DepartmentName: 'Electrical & Electronics Department', OptionCode: 'OPT-ET' },
    { DepartmentCode: 'DEPT-CIV', DepartmentName: 'Civil Engineering Department', OptionCode: 'OPT-CE' },
    { DepartmentCode: 'DEPT-HOS', DepartmentName: 'Tourism & Hospitality Department', OptionCode: 'OPT-HM' },
  ]);

  // 3. Create sample Completed projects so students can test searching right away
  await Project.bulkCreate([
    {
      ProjectCode: 'PRJ-2025-001',
      ProjectName: 'Smart Irrigation System for Musanze Farmers',
      ProjectProblems: 'Farmers in Musanze lose crops due to irregular rainfall and manual watering guesswork.',
      ProjectSolutions: 'IoT soil moisture sensors connected to an automated water pump and mobile alerts.',
      ProjectAbstract: 'An automated solar-powered irrigation platform designed for small-scale potato and vegetable farmers in Musanze District.',
      ProjectDissertation: 'Dissertation_Smart_Irrigation_2025.pdf',
      ProjectSourceCodes: 'https://github.com/rp-musanze-fyp/smart-irrigation',
      OptionCode: 'OPT-ET',
      StudentRegNumber: null,
      ProjectStatus: 'Completed',
    },
    {
      ProjectCode: 'PRJ-2025-002',
      ProjectName: 'Campus Hostel Allocation and Fee Tracking Portal',
      ProjectProblems: 'Manual hostel room allocation causes double booking and delays in tracking student accommodation payments.',
      ProjectSolutions: 'A web portal automating room applications, hostel assignment, and digital receipt verification.',
      ProjectAbstract: 'A centralized web management system for RP Musanze College student accommodation and fee reporting.',
      ProjectDissertation: 'Dissertation_Hostel_Portal_2025.pdf',
      ProjectSourceCodes: 'https://github.com/rp-musanze-fyp/campus-hostel-portal',
      OptionCode: 'OPT-IT',
      StudentRegNumber: null,
      ProjectStatus: 'Completed',
    },
  ]);

  console.log('Seeded initial RP Musanze Options, Departments, and sample Completed Projects.');
}

module.exports = { seedInitialData };
