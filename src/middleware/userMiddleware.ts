import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthPayload } from "../../@types/express";

export const userMiddleware = async (req : Request, res : Response, next : NextFunction) => {

    try {
        const headers = req.headers.authorization;
    
        if(!headers || !headers.startsWith("Bearer ")) {
            res.status(401).json({
                message : "Invalid token"
            })
            return
        }
        const secret = process.env.JWT_ACCESS_SECRET as string;
        const token = headers.split(" ")[1] as string;

        const decode = jwt.verify(token, secret);

        req.user = decode as AuthPayload;

        next();
    } catch(e) {
         res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}