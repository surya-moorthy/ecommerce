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

type createCartItem = z.infer<typeof createOrIncCartItem>;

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