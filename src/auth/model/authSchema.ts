import type { Role } from "@/generated/prisma/client"

export type UserSchema = {
    username : string,
    email : string,
    hashed_password : string
}

export type CreateUserResponse = {
    id : string,
    username : string,
    email : string,
    is_active : boolean,
    role : { role : string } | null
}