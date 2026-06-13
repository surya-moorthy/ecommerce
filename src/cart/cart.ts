import { prisma } from "@/db";
import { userMiddleware } from "@/middleware/userMiddleware";
import { Router, type Request, type Response } from "express";
import z from "zod";
export const router = Router();

const createOrIncCartItem = z.object({
    productId : z.string().nonempty(),
    price : z.int32().positive(),
    quantity : z.int().positive()
})

const updateCarItem = z.object({
    price : z.int32().positive().optional(),
    quantity : z.int().positive().optional()
}) 

type createCartItem = z.infer<typeof createOrIncCartItem>;
type updateCartItem = z.infer<typeof updateCarItem>;

router.post("", userMiddleware, async (req : Request<{},{},createCartItem>, res : Response) => {
    try {
        const result = createOrIncCartItem.safeParse(req.body);

        if(!result.success) {
            res.status(400).json({
                message : result.error.message
            })
            return;
        }

        const {productId,quantity,price} = result.data;

        const userId = req.user?.id as string;

        const cart = await prisma.cart.findUnique({
            where : {userId : userId},
            select : {
               id : true 
            }
        })

        let new_cart_item = null;

        if(!cart) {
            const new_cart = await prisma.cart.create({
                data : {userId},             
                select : {
                    id : true 
                }
            })

            new_cart_item = await prisma.cart_items.create({
                data : {
                    price,
                    quantity,
                    productId,
                    cartId : new_cart.id
                }
            })
        } else {
            new_cart_item = await prisma.cart_items.upsert({
                where : {
                    cartId : cart.id
                },
                update : {
                    quantity : {
                        increment : quantity
                    }
                },
                create : {
                    price,
                    quantity,
                    cartId : cart.id,
                    productId
                }
            })
        }

        res.status(200).json({
            message : "item added successfully",
            new_cart_item
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }

})

router.get("", async (req : Request, res : Response) => {
    try {
        const userId = req.user?.id as string;
        
        const cart = await prisma.cart.findUnique({
            where : {userId : userId},
            omit : {
                createdAt : true,
                updatedAt : true,  
            },
            include : {
                cart_items : {
                    omit : {
                        cartId : true
                    }
                }
            }

        })

        if(!cart) {
            res.status(404).json({
                message : "no item is added."
            })
            return;
        }

        res.json({cart})
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.patch("/items/:productId", async (req : Request<{productId : string},{},updateCartItem>, res : Response) => {
    try {

        const result = updateCarItem.safeParse(req.body);

        if(!result.success) {
            res.status(400).json({
                message : result.error.message
            })
            return;
        }

        const productId = req.params.productId as string;

        const cart_item = await prisma.cart_items.update({
            where : {productId : productId},
            data : result.data
        })

        if(!cart_item) {
            res.status(404).json({
                message : "no such item added."
            })
            return;
        }

        res.json({
            message : "Update done successfully",
            cart_item
        });
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.delete("/items/:productId", async (req : Request, res : Response) => {
    try {
        const productId = req.params.productId as string;

        const cart_item = await prisma.cart_items.delete({
            where : {productId : productId}
        })

        if(!cart_item) {
            res.status(404).json({
                message : "no such item added."
            })
            return;
        }

        res.json({
            message : "Deleted successfully."
        });

    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.delete("", async (req : Request, res : Response) => {
    try {
        const userId = req.user?.id as string;

        await prisma.cart.delete({
            where : {userId : userId}
        })

        res.json({
            message : "Cart Deleted successfuly."
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})
