import { prisma } from "@/db";
import { adminMiddleware } from "@/middleware/adminMiddleware";
import { userMiddleware } from "@/middleware/userMiddleware";
import { Router, type Request, type Response } from "express";
import z from "zod";
export const router = Router();

const createProductSchema = z.object({
    name : z.string().min(3),
    description : z.string(),
    brand : z.string(),
    price : z.number().positive(),
    category : z.string()
})

type createProductInput = z.infer<typeof createProductSchema>;

router.post("/", userMiddleware, adminMiddleware, async (req : Request, res : Response) => {
    try {
        const result = createProductSchema.safeParse(createProductSchema);

        if(!result.success) {
            res.status(400).json({
                message : result.error.message
            });
            return;
        }

        const {name , description, brand, price, category} = result.data as createProductInput;

        const getProduct = await prisma.product.findUnique({
            where : {name}
        })

        if(getProduct) {
            res.status(409).json({
                message : "product exist."
            })
            return;
        }

        const isCategoryExist = await prisma.category.findUnique({
            where : {category}
        })

        if(!isCategoryExist) {
            res.status(404).json({
                message : "category not found"
            })
            return;
        }

        const addProduct = await prisma.product.create({
            data : {
                name,
                brand,
                description,
                price,
                category : {
                    connect : {
                        category
                    }
                }
            }, omit : {
                updatedAt : true,
                createdAt : true,
                categoryId : true
            }
        })

        res.status(201).json({
            message : "product added successfully",
            addProduct
        })

    } catch(e) {
        res.status(500).json({
            message : "Internal server error."
        })
    }
})



router.get("/")
router.get("/:id")
router.patch("/:id", userMiddleware, adminMiddleware)
router.delete("/:id", userMiddleware, adminMiddleware)