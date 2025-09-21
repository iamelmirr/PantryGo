"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const index_1 = require("../index");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
router.post('/register', async (req, res) => {
    try {
        const { email, password } = registerSchema.parse(req.body);
        const existingUser = await index_1.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });
        if (existingUser) {
            res.status(400).json({
                error: 'User Already Exists',
                message: 'Account with this email already exists',
            });
            return;
        }
        const saltRounds = 12;
        const hashedPassword = await bcrypt_1.default.hash(password, saltRounds);
        const user = await index_1.prisma.user.create({
            data: {
                email: email.toLowerCase(),
                password: hashedPassword,
                preferences: {
                    create: {
                        diet: 'NO_PREFERENCE',
                        allergens: [],
                        maxTimeMin: 40,
                        skillLevel: 'BEGINNER',
                        language: 'hr',
                    },
                },
            },
            select: {
                id: true,
                email: true,
                createdAt: true,
                preferences: true,
            },
        });
        const jwtSecret = process.env.JWT_SECRET;
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, jwtSecret, {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        });
        res.status(201).json({
            message: 'User created successfully',
            user,
            token,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                error: 'Validation Error',
                message: error.errors[0]?.message || 'Invalid input data',
            });
            return;
        }
        res.status(500).json({
            error: 'Registration Failed',
            message: 'Unable to create account. Please try again.',
        });
    }
});
router.post('/login', async (req, res) => {
    try {
        const { email, password } = loginSchema.parse(req.body);
        const user = await index_1.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            include: { preferences: true },
        });
        if (!user) {
            res.status(401).json({
                error: 'Invalid Credentials',
                message: 'Email or password is incorrect',
            });
            return;
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({
                error: 'Invalid Credentials',
                message: 'Email or password is incorrect',
            });
            return;
        }
        const jwtSecret = process.env.JWT_SECRET;
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, jwtSecret, {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        });
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            message: 'Login successful',
            user: userWithoutPassword,
            token,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                error: 'Validation Error',
                message: error.errors[0]?.message || 'Invalid input data',
            });
            return;
        }
        res.status(500).json({
            error: 'Login Failed',
            message: 'Unable to log in. Please try again.',
        });
    }
});
router.post('/logout', (req, res) => {
    res.json({
        message: 'Logged out successfully',
    });
});
exports.default = router;
//# sourceMappingURL=auth-fixed.js.map