import User from '../models/User.js';
import bcrypt from 'bcrypt';
import { generateAccessToken, createRefreshToken } from '../utils/token.js';
import RefreshToken from '../models/RefreshToken.js';


const register = async (req, res) => {
try {
const { name, email, password, role, zoneId, divisionId, stationId } = req.body;
if (!name || !email || !password || !role)
return res.status(400).json({ message: 'All fields required' });


const emailLower = String(email).toLowerCase();
const existing = await User.findOne({ email: emailLower });
if (existing) return res.status(400).json({ message: 'Email already exists' });


// Role-specific validation
if (role === 'division_admin' && !zoneId) return res.status(400).json({ message: 'division_admin requires zoneId' });
if (role === 'station_supervisor' && !divisionId) return res.status(400).json({ message: 'station_supervisor requires divisionId' });


const passwordHash = await bcrypt.hash(password, 12);
const user = new User({ name, email: emailLower, passwordHash, role, zoneId, divisionId, stationId });
await user.save();


const accessToken = generateAccessToken(user);
const rt = await createRefreshToken({ userId: user._id, ip: req.ip, userAgent: req.get('User-Agent') });


res.status(201).json({
user: { id: user._id, name: user.name, email: user.email, role: user.role },
accessToken,
refreshToken: rt.token
});
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};

const login = async (req, res) => {
try {
const { email, password } = req.body;
const emailLower = String(email).toLowerCase();
const user = await User.findOne({ email: emailLower });
if (!user) return res.status(400).json({ message: 'Invalid credentials' });
if (user.status !== 'active') return res.status(403).json({ message: 'User not active' });


const match = await bcrypt.compare(password, user.passwordHash);
if (!match) return res.status(400).json({ message: 'Invalid credentials' });


user.lastLogin = new Date();
await user.save();


const accessToken = generateAccessToken(user);
const rt = await createRefreshToken({ userId: user._id, ip: req.ip, userAgent: req.get('User-Agent') });


res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, accessToken, refreshToken: rt.token });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};

const refresh = async (req, res) => {
try {
const { refreshToken } = req.body;
if (!refreshToken) return res.status(400).json({ message: 'Refresh token required' });
const stored = await RefreshToken.findOne({ token: refreshToken });
if (!stored || stored.revoked) return res.status(401).json({ message: 'Invalid refresh token' });
if (stored.expiresAt < new Date()) return res.status(401).json({ message: 'Refresh token expired' });


const user = await User.findById(stored.user);
if (!user) return res.status(401).json({ message: 'Invalid token (no user)' });


// rotate: revoke old and issue new
stored.revoked = true;
const newRt = await createRefreshToken({ userId: user._id, ip: req.ip, userAgent: req.get('User-Agent') });
stored.replacedByToken = newRt.token;
await stored.save();


const accessToken = generateAccessToken(user);
res.json({ accessToken, refreshToken: newRt.token });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


const revokeRefresh = async (req, res) => {
try {
const { refreshToken } = req.body;
if (!refreshToken) return res.status(400).json({ message: 'Refresh token required' });
const stored = await RefreshToken.findOne({ token: refreshToken });
if (!stored) return res.status(404).json({ message: 'Not found' });
stored.revoked = true;
await stored.save();
res.json({ message: 'Revoked' });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


const me = async (req, res) => {
try {
const user = await User.findById(req.user.id).select('-passwordHash');
res.json({ user });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


export { register, login, refresh, revokeRefresh, me };