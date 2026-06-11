import { prisma } from "@/db";
import type { PrismaClient, User } from "@/generated/prisma/client";
import type { CreateUserResponse, UserSchema } from "@/auth/model/authSchema";

export class UserRepository {

    constructor(prisma : PrismaClient) {}

    async findUser(email : string) : Promise<User | null> {
        const getUser = await prisma.user.findUnique({
            where : {email}
        })

        return getUser
    }

    async create(data : UserSchema) : Promise<CreateUserResponse> {
        const {username, email, hashed_password} = data;
        const createUser = await prisma.user.create({
            data : {
                username,
                email,
                hashed_password
            }, select : {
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

        return createUser;
    }
}