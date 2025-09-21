"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const index_1 = require("../index");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateToken);
const pantryItemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    quantity: zod_1.z.number().positive().default(1),
    unit: zod_1.z.string().default('pcs'),
    barcode: zod_1.z.string().optional(),
    expiryDate: zod_1.z.string().datetime().optional(),
    category: zod_1.z.string().optional(),
    location: zod_1.z.enum(['FRIDGE', 'FREEZER', 'PANTRY']).default('PANTRY'),
    notes: zod_1.z.string().optional(),
});
router.get('/', async (req, res) => {
    try {
        const items = await index_1.prisma.pantryItem.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ items, count: items.length });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch pantry items' });
    }
});
router.post('/', async (req, res) => {
    try {
        const data = pantryItemSchema.parse(req.body);
        const item = await index_1.prisma.pantryItem.create({
            data: {
                ...data,
                userId: req.userId,
                expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
            },
        });
        res.status(201).json({ item });
    }
    catch (error) {
        res.status(400).json({ error: error.message || 'Failed to add item' });
    }
});
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const data = pantryItemSchema.partial().parse(req.body);
        const existingItem = await index_1.prisma.pantryItem.findFirst({
            where: { id, userId: req.userId },
        });
        if (!existingItem) {
            return res.status(404).json({ error: 'Item not found' });
        }
        const updatedItem = await index_1.prisma.pantryItem.update({
            where: { id },
            data: {
                ...data,
                expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
            },
        });
        res.json({ item: updatedItem });
    }
    catch (error) {
        res.status(400).json({ error: error.message || 'Failed to update item' });
    }
});
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const existingItem = await index_1.prisma.pantryItem.findFirst({
            where: { id, userId: req.userId },
        });
        if (!existingItem) {
            return res.status(404).json({ error: 'Item not found' });
        }
        await index_1.prisma.pantryItem.delete({ where: { id } });
        res.json({ message: 'Item deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete item' });
    }
});
exports.default = router;
//# sourceMappingURL=pantry.js.map