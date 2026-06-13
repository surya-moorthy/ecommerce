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

const patchProductSchema = z.object({
    name: z.string().min(3).optional(),
    description: z.string().optional(),
    brand: z.string().optional(),
    price: z.number().positive().optional(),
    stock: z.number().int().optional()
});

interface SearchQueryParam {
    search? : string
    category? : string
    brand? : string
    minPrice? : number
    maxPrice? : number
    sort? : string
    cursor? : string | undefined
    limit? : number
}

type createProductInput = z.infer<typeof createProductSchema>;

router.post("", userMiddleware, adminMiddleware, async (req : Request, res : Response) => {
    try {
        console.log("helloworld");
        const result = createProductSchema.safeParse(req.body);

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

router.get("", userMiddleware, async (req : Request<{},{},{},SearchQueryParam>, res : Response) => {
    const {cursor, limit, brand, category, search, sort} = req.query; 
    let orderBy = {};

    switch (sort) {
        case "price_asc":
            orderBy = { price: "asc" };
            break;

        case "price_desc":
            orderBy = { price: "desc" };
            break;

        case "name_asc":
            orderBy = { name: "asc" };
            break;

        case "name_desc":
            orderBy = { name: "desc" };
            break;

        default:
            orderBy = { createdAt: "desc" };
    }

    const products = await prisma.product.findMany({
        where : {
            name : search ? {contains : search, mode : "insensitive"} : undefined,
            category : category ? { category : category } : undefined,
            brand : brand ? brand : undefined
        },
        orderBy,

        take: limit ? Number(limit) + 1 : undefined,
        cursor: cursor ? {id : String(cursor)} : undefined,
        skip : cursor ? 1 : 0,
    })

    const hasNextPages = products.length > Number(limit);
    const trimmed = hasNextPages ? products.slice(0, Number(limit)) : products;
    const   nextPageId = trimmed[trimmed.length - 1]?.id;

    res.json({
        products : trimmed,
        nextPageId
    })
})

router.get("/:id", userMiddleware ,async(req : Request, res : Response) => {
    const id = req.query.id as string;
    const getProduct = await prisma.product.findUnique({
        where : {id},
        omit : {
            createdAt : true,
            stock : true,
            updatedAt : true
        }
    })  

    if(!getProduct) {
        res.status(404).json({
            message : "Product Not Found"
        })
        return
    }

    res.status(200).json({
        product : {
            id : getProduct.id,
            name : getProduct.name,
            description : getProduct.description,
            brand : getProduct.brand
        }
    })
})

router.patch("/:id", userMiddleware, adminMiddleware, async (req : Request , res : Response) => {
    try {
        const id = req.params.id as string;
        const result = patchProductSchema.safeParse(req.body);

        if(!result.success) {
            res.status(400).json({
                message : result.error.message
            });
            return;
        }

        const updateProduct = await prisma.product.update({
            where : {id},
            data : result.data,
            include : {
                category : {
                    select : {
                        category : true
                    }
                }
            }
        });

        res.json({
            message : "Updated successfully",
            updateProduct
        })
    } catch(e) {
        res.status(500).json({
            message : "Internal server error",
            e
        })
    }
})

router.delete("/:id", userMiddleware, adminMiddleware, async (req : Request, res : Response) => {
    try {
        const id = req.query.id as string;

        await prisma.product.delete({
            where : {id}
        })

        res.json({
            message : "deleted successfully"
        })

    } catch(e) {
        res.status(500).json({
            msg : "Internal server error"
        })
    }
})