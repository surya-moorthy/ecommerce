import { userMiddleware } from "@/middleware/userMiddleware";
import { Router, type Request, type Response } from "express";

export const router = Router();

router.post("", userMiddleware ,async (req : Request, res : Response) => {
    try {
        

        res.status(201).json({
            message : ""
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.get("", userMiddleware ,async (req : Request, res : Response) => {
    try {

        res.json({
            message : ""
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.get("/:orderId", userMiddleware ,async (req : Request, res : Response) => {
    try {

        res.json({
            message : ""
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.delete("", userMiddleware ,async (req : Request, res : Response) => {
    try {

        res.json({
            message : ""
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})