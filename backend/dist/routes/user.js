"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateToken);
router.get('/preferences', async (req, res) => {
    try {
        res.json({ user: { preferences: {} } });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch user preferences' });
    }
});
router.put('/preferences', async (req, res) => {
    try {
        res.json({ message: 'Preferences updated', preferences: {} });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update preferences' });
    }
});
exports.default = router;
//# sourceMappingURL=user.js.map