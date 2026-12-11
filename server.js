const path = require('path');
const express = require('express');

const { ensureDatabaseExists } = require('./config/database');
const { sequelize, Project, Option, Department } = require('./models');
const { seedInitialData } = require('./seed/seedData');
const { attachCurrentUser } = require('./middleware/authMiddleware');
const { renderHomePage } = require('./views/homeView');
const { renderLayout } = require('./views/layout');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const programRoutes = require('./routes/programRoutes');
const supervisorRoutes = require('./routes/supervisorRoutes');

const app = express();
const PORT = Number(process.env.PORT || 3000);


app.use(express.urlencoded({ extended: true }));


app.use(express.static(path.join(__dirname, 'public')));

app.use(attachCurrentUser);


app.get('/', async (req, res) => {
  const [projects, options, departments] = await Promise.all([
    Project.count(),
    Option.count(),
    Department.count(),
  ]);

  res.send(
    renderHomePage({
      currentUser: req.currentUser,
      success: req.query.success,
      error: req.query.error,
      stats: { projects, options, departments },
    })
  );
});

app.use(authRoutes);
app.use(studentRoutes);
app.use(programRoutes);
app.use(supervisorRoutes);

app.use((req, res) => {
  res.status(404).send(
    renderLayout({
      title: 'Page Not Found',
      currentUser: req.currentUser,
      error: 'The page you requested does not exist.',
      content: `<div class="card"><a class="btn btn-primary" href="/">Go Back Home</a></div>`,
    })
  );
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).send(
    renderLayout({
      title: 'Server Error',
      currentUser: req.currentUser,
      error: `Something went wrong: ${err.message}`,
      content: `<div class="card"><a class="btn btn-primary" href="/">Go Back Home</a></div>`,
    })
  );
});


async function startServer() {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    await sequelize.sync();
    await seedInitialData();

    app.listen(PORT, () => {
      console.log(`RP/FYP Portal is running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start RP/FYP Portal:', err.message);
    console.error('Check that MySQL is running and DB_USER / DB_PASSWORD are correct.');
    process.exit(1);
  }
}

startServer();
