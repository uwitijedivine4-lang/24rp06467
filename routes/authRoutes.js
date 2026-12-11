const express = require('express');
const { Op } = require('sequelize');
const { Student, Option } = require('../models');
const { hashPassword, verifyPassword, setSessionCookie, clearSessionCookie } = require('../utils/auth');
const { renderRegisterPage, renderLoginPage } = require('../views/authView');

const router = express.Router();

router.get('/register', async (req, res) => {
  const options = await Option.findAll({ order: [['OptionName', 'ASC']] });
  res.send(
    renderRegisterPage({
      currentUser: req.currentUser,
      options,
      error: req.query.error,
    })
  );
});


router.post('/register', async (req, res) => {
  const {
    StudentRegNumber,
    StudentFirstName,
    StudentLastName,
    StudentGender,
    StudentEmail,
    StudentPhoneNumber,
    OptionCode,
    Password,
  } = req.body;

  const regNo = (StudentRegNumber || '').trim();
  const email = (StudentEmail || '').trim();
  const phone = (StudentPhoneNumber || '').trim();

  if (!regNo || !StudentFirstName || !StudentLastName || !StudentGender || !email || !phone || !Password) {
    return res.redirect('/register?error=' + encodeURIComponent('All required fields must be filled in.'));
  }

  
  const existing = await Student.findOne({
    where: {
      [Op.or]: [
        { StudentRegNumber: regNo },
        { StudentEmail: email },
        { StudentPhoneNumber: phone },
      ],
    },
  });

  if (existing) {
    return res.redirect(
      '/register?error=' +
        encodeURIComponent('A student with that Registration Number, Email, or Phone Number already exists.')
    );
  }

  await Student.create({
    StudentRegNumber: regNo,
    StudentFirstName: StudentFirstName.trim(),
    StudentLastName: StudentLastName.trim(),
    StudentGender: StudentGender.trim(),
    StudentEmail: email,
    StudentPhoneNumber: phone,
    Password: hashPassword(Password),
  });

 
  if (OptionCode) {
    const selectedOption = await Option.findByPk(OptionCode);
    if (selectedOption && !selectedOption.StudnetRegNumber) {
      await selectedOption.update({ StudnetRegNumber: regNo });
    }
  }

  res.redirect('/login?success=' + encodeURIComponent('Account created! Please log in with your Registration Number.'));
});

router.get('/login', (req, res) => {
  res.send(
    renderLoginPage({
      currentUser: req.currentUser,
      success: req.query.success,
      error: req.query.error,
    })
  );
});

router.post('/login', async (req, res) => {
  const regNo = (req.body.StudentRegNumber || '').trim();
  const password = req.body.Password || '';

  const student = await Student.findByPk(regNo);
  if (!student || !verifyPassword(password, student.Password)) {
    return res.redirect('/login?error=' + encodeURIComponent('Invalid Registration Number or Password.'));
  }

  setSessionCookie(res, {
    role: 'student',
    id: student.StudentRegNumber,
    name: `${student.StudentFirstName} ${student.StudentLastName}`,
  });

  res.redirect('/dashboard?success=' + encodeURIComponent('Welcome back!'));
});


router.get('/logout', (req, res) => {
  clearSessionCookie(res);
  res.redirect('/?success=' + encodeURIComponent('You have been logged out.'));
});

module.exports = router;
