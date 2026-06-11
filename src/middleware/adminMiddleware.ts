import type { NextFunction, Request, Response } from "express";

export const adminMiddleware = async (req : Request, res : Response, next : NextFunction) => {
    try {
        if (req.user?.role.toLowerCase() != "admin") {
            res.status(403).json({
                message : "Unauthorized"
            })
        }
        next();
    } catch(e) {
         res.status(500).json({
            message: "Internal Server error"
        });
    }
}