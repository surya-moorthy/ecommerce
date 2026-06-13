import { prisma } from "@/db";
import { adminMiddleware } from "@/middleware/adminMiddleware";
import { userMiddleware } from "@/middleware/userMiddleware";
import { Router, type Request, type Response } from "express";
import z from "zod";

export const router = Router();

const createCategorySchema = z.object({
    category : z.string().trim().min(3).max(50)
})

router.post("", userMiddleware, adminMiddleware, async (req : Request, res : Response) => {
    try {
        const result = createCategorySchema.safeParse(req.body);

        if(!result.success) {
            res.status(400).json({
                message : result.error.message
            });
            return;
        }

        const isCategoryExist = await prisma.category.findUnique({
            where : {category : result.data.category}
        })

        if(isCategoryExist) {
            res.status(409).json({
                message : "category already exist."
            })
            return;
        }

        const createCategory = await prisma.category.create({
            data : result.data,
            omit : {
            updatedAt : true 
            }
        })

        res.status(201).json({
            message : "New category created.",
            createCategory
        })
    } catch(e) {
        res.status(500).json({
            message : "Internal Server error"
        })
    }
})

router.get("", async (req : Request, res : Response) => {
    try {
        const getCategories = await prisma.category.findMany({
            omit : {
                createdAt : true,
                updatedAt : true
            }
        });

        res.json({
            categories : getCategories
        })
    } catch(e) {
        res.status(500).json({
            message : "Internal server error"
        })
    }
})

router.get("/:id", async (req : Request, res : Response) => {
    try {
        const id = req.query.id as string;

        const getCategory = await prisma.category.findUnique({
            where : {id},
            omit : {
                createdAt : true,
                updatedAt : true
            }
        });

        res.json({
            category : getCategory
        })
    } catch(e) {
        res.status(500).json({
            message : "Internal server error"
        })
    }
})

router.delete("/:id", async (req : Request, res : Response) => {
    try {
        const id = req.params.id as string;
        const isCategoryExist = await prisma.category.findUnique({
            where : {id : id}
        })

        if(!isCategoryExist) {
            res.status(404).json({
                message : "No Such category"
            })
            return
        }

        await prisma.product.deleteMany({
            where : {
                category : {
                    id
                }
            }
        })

        await prisma.category.delete({
            where : {id}
        })
        
        res.json({
            message : "Deleted successfully"
        })

    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})



