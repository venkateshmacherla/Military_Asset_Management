// Restricts a route to a specific set of roles.
// Usage: router.post('/purchases', authenticate, authorize('ADMIN', 'LOGISTICS_OFFICER'), handler)
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Insufficient authorization level.",
      });
    }
    next();
  };
};

// Backward-compatible alias (some route files were written against this name).
export const authorizeRoles = authorize;

// Forces query/body context to the caller's own base when they are a
// BASE_COMMANDER, so they can never read or write another base's data —
// even if they manually pass a different baseId in the request.
export const enforceBaseScope = (req, res, next) => {
  if (req.user?.role === "BASE_COMMANDER") {
    req.query.baseId = String(req.user.baseId);
    if (req.body && typeof req.body === "object") {
      if ("baseId" in req.body) req.body.baseId = req.user.baseId;
      if ("sourceBaseId" in req.body) req.body.sourceBaseId = req.user.baseId;
    }
  }
  next();
};
