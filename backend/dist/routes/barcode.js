"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/:code', async (req, res) => {
    try {
        const { code } = req.params;
        res.json({
            message: 'Barcode lookup not yet implemented',
            barcode: code,
            product: null
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Barcode lookup failed' });
    }
});
exports.default = router;
//# sourceMappingURL=barcode.js.map