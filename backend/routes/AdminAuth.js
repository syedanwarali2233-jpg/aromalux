
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword || !process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Admin authentication is not configured'
      });
    }

    const emailMatch =
      email.trim().toLowerCase() === adminEmail.trim().toLowerCase();

    const passwordMatch = await bcrypt.compare(
      password,
      adminPassword
    ).catch(() => false);

    // Also support initial plain-text password from .env
    const validPassword =
      passwordMatch || password === adminPassword;

    if (!emailMatch || !validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { email: adminEmail, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      success: true,
      message: 'Admin login successful',
      token
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

module.exports = router;
