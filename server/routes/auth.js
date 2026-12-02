import express from 'express';
import jwt from 'jsonwebtoken';
import db from '../database/database.js';
import bcrypt from 'bcrypt';

const router = express.Router();

router.post('/login', async (req, res) => {
  // Authenticate
  const { email, password } = req.body;

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const user = db.prepare(`
  SELECT User.userID, User.name, User.email, User.userType, Login.passwordHash 
  FROM User 
  JOIN Login ON User.userID = Login.userID 
  WHERE User.email = ?
  `).get(email.trim());

  if (!user) {
    return res.status(401).json({ message: 'Invalid email' });
  }

  const validPass = await bcrypt.compare(password, user.passwordHash);

  if (!validPass) {
    return res.status(401).json({ message: 'Invalid password' });
  }


  // Make jwt token
  const accessToken = jwt.sign({ email: user.email, name: user.name, userType: user.userType, userID: user.userID }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });

  res.json({
    accessToken: accessToken,
  });
});

router.post('/register', async (req, res) => {

  // get data out of body and check if all required fields exist
  const { password, email, name, userType, street, city, state, zip } = req.body;
  if (
    typeof password !== 'string' || !password ||
    ![name, email, street, city, state, zip].every(value => typeof value === 'string' && value.trim()) ||
    !['buyer', 'seller'].includes(userType) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ message: "Invalid fields" });
  }

  const normalizedEmail = email.trim();

  // Check if email already exists
  const existingUser = db.prepare('SELECT email FROM User WHERE email=?').get(normalizedEmail);
  if (existingUser) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  // add seperate creates for different types of accounts
  const createSeller = db.transaction(() => {

    const regUser = db.prepare('INSERT INTO User (name, email, userType) VALUES (?, ?, ?)').run(name.trim(), normalizedEmail, userType);

    const userID = regUser.lastInsertRowid;

    db.prepare('INSERT INTO Login (userID, passwordHash) VALUES (?, ?)').run(userID, hash);

    const regAddress = db.prepare('INSERT INTO Address (street, city, state, zip) VALUES (?, ?, ?, ?)').run(street.trim(), city.trim(), state.trim(), zip.trim());

    const addressID = regAddress.lastInsertRowid;

    db.prepare('INSERT INTO Seller (userID, addressID) VALUES (?, ?)').run(userID, addressID);

  });

  const createBuyer = db.transaction(() => {

    const regUser = db.prepare('INSERT INTO User (name, email, userType) VALUES (?, ?, ?)').run(name.trim(), normalizedEmail, userType);

    const userID = regUser.lastInsertRowid;

    db.prepare('INSERT INTO Login (userID, passwordHash) VALUES (?, ?)').run(userID, hash);

    const regAddress = db.prepare('INSERT INTO Address (street, city, state, zip) VALUES (?, ?, ?, ?)').run(street.trim(), city.trim(), state.trim(), zip.trim());

    const addressID = regAddress.lastInsertRowid;

    db.prepare('INSERT INTO Buyer (userID, shippingAddressID) VALUES (?, ?)').run(userID, addressID);

  });

  try {
    switch (userType) {
      case ('buyer'):
        createBuyer();
        break;
      case ('seller'):
        createSeller();
        break;
      default:
        break;
    }
  } catch (error) {
    return res.status(500).json({ message: "Failed to create Account", error: `${error}` });
  }

  res.status(201).json({
    "Status": "Registered"
  });


});

export default router;
