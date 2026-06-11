import * as express from "express";

interface AuthPayload {
    id: string;
    email: string;
    role: string;
}


declare global {
    namespace Express {
        interface Request {
            user? : AuthPayload
        }
    }
}