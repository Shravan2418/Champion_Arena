const { getSessionCookieName } = require("../utils/session");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Browsers attach the session cookie automatically, so a request that changes
// data with that cookie must also come from one of our own origins.
const csrfProtection = (allowedOrigins) => (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || !req.cookies?.[getSessionCookieName()]) {
        return next();
    }

    if (allowedOrigins.includes(req.get("origin"))) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Request blocked: untrusted origin",
        code: "CSRF_BLOCKED",
    });
};

module.exports = csrfProtection;
