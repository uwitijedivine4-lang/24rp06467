# RP Musanze College — RP/FYP Portal

A beginner-friendly **Node.js + Express + Sequelize + MySQL** full-stack web application for managing Final Year Projects (FYP) at RP Musanze College.

## How the Project Is Organized

- `server.js` — Main entry point. Connects to MySQL, creates tables, inserts starter data, and starts Express on port `3000`.
- `config/database.js` — Creates the `FYP` database if it does not exist and configures Sequelize.
- `models/` — Database tables matching the specification:
  - `Student.js` (`StudentRegNumber` PK, `StudentFirstName`, `StudentLastName`, `StudentGender`, `StudentEmail`, `StudentPhoneNumber`, `Password`)
  - `Option.js` (`OptionCode` PK, `OptionName`, `StudnetRegNumber` FK)
  - `Department.js` (`DepartmentCode` PK, `DepartmentName`, `OptionCode` FK)
  - `Project.js` (`ProjectCode` PK, `ProjectName`, `ProjectProblems`, `ProjectSolutions`, `ProjectAbstract`, `ProjectDissertation`, `ProjectSourceCodes`, `OptionCode` FK, `StudentRegNumber` FK, `ProjectStatus`)
  - `Supervisor.js` (`SupervisorEmail` PK, `SpervisorFirstName`, `SupervisorLastName`, `SpervisorPhoneNumber`, `ProjectCode` FK)
  - `ProjectMessage.js` (Direct Student–Supervisor interaction messages)
- `utils/auth.js` — Password hashing (built-in `crypto.scryptSync`) and signed login cookie helpers.
- `middleware/authMiddleware.js` — Protects Student, Program Coordinator, and Supervisor pages.
- `routes/` — Express route handlers for authentication, students, program coordinator, and supervisors.
- `views/` — Simple server-rendered HTML templates (no extra template engine needed).
- `public/style.css` — Clean styling for all pages.

## How to Run

1. Make sure **MySQL** is running locally (for example via XAMPP, WAMP, or MySQL Server).
2. If your MySQL user/password is not `root` with an empty password, set environment variables in PowerShell before running:
   ```powershell
   $env:DB_USER="root"
   $env:DB_PASSWORD="your_mysql_password"
   ```
3. Start the server:
   ```powershell
   npm start
   ```
4. Open your browser at `http://localhost:3000`.

## Walkthrough of User Flows

1. **Student**: Go to **Student Register**, create an account, log in with your Registration Number & Password, **Search Projects** to avoid duplicating existing work, and **Submit Proposal**. You can **Modify** or **Delete** your project while its status is `Pending`.
2. **Program Coordinator**: Go to **Program Login** (`coordinator` / `fyp2026`), **Approve** student proposals (which locks editing/deleting), and **Assign Supervisor** using the supervisor's email, name, and phone.
3. **Supervisor & Student Interaction**: Go to **Supervisor Login** using the assigned `SupervisorEmail`. Both the Student (on their Project Detail page) and the Supervisor can exchange direct messages and mark the project `Completed` upon completion.

## Before Final Submission

Remember the instruction in the assignment brief: rename your project folder (and `"name"` in `package.json`) to your **RegistrationNumber**.
