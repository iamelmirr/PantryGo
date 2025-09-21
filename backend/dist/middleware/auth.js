"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_1 = require("../index");
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            res.status(401).json({
                error: 'Access Denied',
                message: 'No token provided',
            });
            return;
        }
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error('JWT_SECRET not configured');
            res.status(500).json({
                error: 'Server Configuration Error',
                message: 'Authentication not properly configured',
            });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, jwtSecret);
        const user = await index_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, email: true },
        });
        if (!user) {
            res.status(401).json({
                error: 'Invalid Token',
                message: 'User no longer exists',
            });
            return;
        }
        req.userId = user.id;
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({
                error: 'Invalid Token',
                message: 'Token is malformed or expired',
            });
            return;
        }
        console.error('Auth middleware error:', error);
        res.status(500).json({
            error: 'Server Error',
            message: 'Authentication failed',
        });
    }
};
exports.authenticateToken = authenticateToken;
//# sourceMappingURL=auth.js.map