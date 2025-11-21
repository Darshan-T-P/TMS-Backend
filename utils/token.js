import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import RefreshToken from '../models/RefreshToken.js';


const generateAccessToken = (user) => {
const payload = { id: user._id, role: user.role };
const expiresIn = process.env.JWT_ACCESS_EXPIRES || '15m';
return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};


const generateRefreshTokenString = () => {
const bytes = parseInt(process.env.REFRESH_TOKEN_BYTES || '64', 10);
return crypto.randomBytes(bytes).toString('hex');
};


const createRefreshToken = async ({ userId, ip, userAgent }) => {
const tokenString = generateRefreshTokenString();
const expiresIn = process.env.JWT_REFRESH_EXPIRES || '7d';
// compute expiry date
const expiresAt = new Date(Date.now() + parseDuration(expiresIn));
const rt = new RefreshToken({ token: tokenString, user: userId, ip, userAgent, expiresAt });
await rt.save();
return rt;
};


function parseDuration(d) {
// simple parser for '7d', '15m', '24h'
    const num = parseInt(d.slice(0, -1), 10);
    const unit = d.slice(-1);
    switch (unit) {
        case 'm':
        return num * 60 * 1000;
        case 'h':
        return num * 60 * 60 * 1000;
        case 'd':
        return num * 24 * 60 * 60 * 1000;
        default:
        return 7 * 24 * 60 * 60 * 1000; // default 7d
}
}


export { generateAccessToken, createRefreshToken };