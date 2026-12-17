import { handleLogin, handleMe, handleRegister } from '../../shared/auth-vercel.js';

export default async function handler(req, res) {
  const action = req.query.action;
  if (req.method !== 'POST' && action !== 'me') return res.status(405).json({ message: 'Method not allowed.' });
  if (action === 'register') return handleRegister(req, res);
  if (action === 'login') return handleLogin(req, res);
  if (action === 'me') return handleMe(req, res);
  return res.status(404).json({ message: 'Auth route not found.' });
}
