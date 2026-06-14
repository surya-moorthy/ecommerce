import { prisma } from "@/db";
import { userMiddleware } from "@/middleware/userMiddleware";
import { Router, type Request, type Response } from "express";

export const router = Router();

router.post("", userMiddleware ,async (req : Request, res : Response) => {
    try {
        const userId = req.user?.id;
        const cart = await prisma.cart.findUnique({
            where : {userId}
        })

        if(!cart) {
            res.status(400).json({
                message : "No cart found"
            })
            return
        }

        const cart_items = await prisma.cart_items.findMany({
            where : {cartId : cart.id}
        })

        const productIds = cart_items.map(i => i.productId);

        const products = await prisma.product.findMany({
            where : {
                id : {
                    in : productIds
                }
            }
        })

        const productMap = new Map(
            products.map((product) => [product.id,product])
        );

        let total_price = 0;

        for (const item of cart_items) {
            const product = productMap.get(item.productId);

            if(!product) {
                throw new Error("No product found");
            }

            if(item.quantity > (product.stock as number)) {
                res.status(400).json({
                    message : `not enough stock on product ${product.name}`
                })
                return;
            }

            total_price += item.quantity * product.price;
        }

        const address = await prisma.user.findUnique({
            where : {
                id : userId
            }, select : {
                address : {
                    select : {
                        id : true
                    }
                }
            }
        })

        await prisma.$transaction( async (tx) => {

            const order = await prisma.order.create({
                data : {
                    total_amount : total_price,
                    userId : userId as string,
                    addressId : address?.address?.id as string,
                }
            })

            await prisma.orderItem.createMany({
                data : cart_items.map( item => ({
                    orderId : order.id,
                    productId : item.productId,
                    quantity : item.quantity,
                    price : item.price
                }))
            })

            for (const item of cart_items) {
                await tx.product.update({
                    where: {
                        id: item.productId
                    },
                    data: {
                        stock: {
                            decrement: item.quantity
                        }
                    }
                });
            }

            await tx.cart.delete({
                where : {
                    id : cart.id
                }
            })
        })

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
        const userId = req.user?.id as string;
        const orders = await prisma.order.findMany({
            where : {
                userId : userId
            },
            select : {
                id : true,
                status : true,
                orderItems : {
                    select : {
                        id : true,
                        productId : true,
                        price : true,
                        quantity : true
                    }
                }
            }
        })

        if(!orders) {
            res.json(400).json({
                message : "No orders found."
            })
        }

        res.json({
            orders
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.get("/:orderId", userMiddleware ,async (req : Request, res : Response) => {
    try {
        const orderId = req.params.orderId as string;
        const order = await prisma.order.findUnique({
            where : {
                id : orderId
            },
            select : {
                id : true,
                status : true,
                orderItems : {
                    select : {
                        id : true,
                        productId : true,
                        price : true,
                        quantity : true
                    }
                }
            }
        })

        if(!order) {
            res.json(400).json({
                message : "No orders found."
            })
        }

        res.json({
            order
        })
    } catch(e) {
        res.status(500).json({
            message : e instanceof Error ? e.message : "Internal server error"
        })
    }
})

router.delete("/:orderId", userMiddleware ,async (req : Request, res : Response) => {
    try {
        const orderId = req.params.orderId as string;
        const order = await prisma.order.delete({
            where : {
                id : orderId
            },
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