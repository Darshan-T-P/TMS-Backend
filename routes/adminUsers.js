import express from 'express';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import User from '../models/User.js';


const router = express.Router();


// List users (super_admin or zone_admin can have filters later)
router.get('/', auth, authorize('super_admin', 'zone_admin', 'division_admin'), async (req, res) => {
const users = await User.find().select('-passwordHash');
res.json({ users });
});


// Create user (admin creates user)
router.post('/', auth, authorize('super_admin', 'zone_admin'), async (req, res) => {
const { name, email, role, zoneId, divisionId, stationId } = req.body;
try {
const user = new User({ name, email: String(email).toLowerCase(), role, zoneId, divisionId, stationId });
await user.save();
res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
} catch (err) {
res.status(400).json({ message: err.message });
}
});


// Update user status / role
router.patch('/:id', auth, authorize('super_admin', 'zone_admin'), async (req, res) => {
try {
const updates = req.body;
const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash');
res.json({ user });
} catch (err) {
res.status(400).json({ message: err.message });
}
});


export default router;