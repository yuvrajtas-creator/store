import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const secret = () => process.env.JWT_SECRET || 'atelier-local-secret';
const publicUser = user => ({ id: user._id, name: user.name, email: user.email });
const tokenFor = user => jwt.sign({ id: user._id.toString(), email: user.email }, secret(), { expiresIn: '7d' });

export const connect = (() => {
  let connection;
  return () => {
    if (!process.env.MONGODB_URI) return Promise.reject(new Error('MONGODB_URI is not configured'));
    if (!connection) connection = mongoose.connect(process.env.MONGODB_URI);
    return connection;
  };
})();

export async function handleRegister(req, res) {
  try {
    await connect();
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: 'Name, email, and a password of at least 6 characters are required.' });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) });
    return res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch { return res.status(500).json({ message: 'Unable to create your account right now.' }); }
}

export async function handleLogin(req, res) {
  try {
    await connect();
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    return res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch { return res.status(500).json({ message: 'Unable to sign you in right now.' }); }
}

export async function handleMe(req, res) {
  try {
    await connect();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Not authenticated.' });
    const payload = jwt.verify(token, secret());
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Account not found.' });
    return res.json({ user: publicUser(user) });
  } catch { return res.status(401).json({ message: 'Session expired. Please sign in again.' }); }
}
