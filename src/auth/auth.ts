import { prisma } from "@/db";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const router = Router();

router.post("/register", async (req : Request, res : Response) => {
    try {
        const {username, password, email, role} = req.body;

        const checkUserExist = await prisma.user.findUnique({
            where : {email : email}
        });

        if (checkUserExist) {
            res.status(403).json({
                message : "User already exist"
            })
            return;
        }

        const hashed_password = await bcrypt.hash(password,12);

        const createUser = await prisma.user.create({
            data : {
                username,
                hashed_password,
                email,
                role : {
                    connect : {
                        role
                    }
                }
            },select : {
                id : true,
                username : true,
                email : true,
                is_active : true,
                role : {
                    select : {
                        role : true
                    }
                }
            }
            
        })

        res.status(201).json({
            message : "User successfully created.",
            user : createUser
        })


    } catch(e) {
        console.log(e)
        res.status(500).json({
            message : "Internal Server Error"
        })
    }
    
})

router.post("/login", async (req : Request, res : Response) => {
    try{
        const {email , password} = req.body;
        const getUser = await prisma.user.findUnique({
            where : {email},
            include : {
                role: {
                select: {
                    role: true
                }
                }
            }
        });

        if(!getUser) {
            res.status(401).json({
               message : "User not found"
            });
            return;
        }

        const verfiypassword = await bcrypt.compare(password, getUser.hashed_password);
        
        if(!verfiypassword) {
            res.status(401).json({
                message : "Incorrect password"
            });
            return;
        }

        const payload = {
            id : getUser.id,
            email : getUser.email,
            role : getUser.role?.role as string
        } 

        await prisma.user.update({
            data : {
                last_login : new Date()
            },
            where : {email: getUser.email}
        })

        const access_secret = process.env.JWT_ACCESS_SECRET as string;
        const refresh_secret = process.env.JWT_REFRESH_SECRET as string; 

        const access_token = jwt.sign(payload, access_secret, {
            algorithm: "HS256",
            expiresIn : "15m"
        });

        const refresh_token = jwt.sign(payload, refresh_secret, {
            algorithm: "HS256",
            expiresIn: "30d"
        });

        res.cookie("refresh_token", refresh_token, {
            httpOnly : true,
            sameSite : "strict",
            maxAge : 30 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            access_token,
            type : "Bearer"
        })

    } catch(e) {
        console.log(e)
        res.status(500).json({
            message : "Internal Server Error"
        })
    }
})

router.post("/logout", async (req : Request, res : Response) => {})
router.post("/forgot-password", async (req : Request, res : Response) => {})
router.post("/reset-password", async (req : Request, res : Response) => {})
router.post("/refresh-token", async (req : Request, res : Response) => {})