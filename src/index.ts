import express, { type Request, type Response } from "express"
import {router as authRouter} from "@/auth/auth"
const PORT = process.env.PORT;
const app = express();

app.use(express.json());

app.use('/auth', authRouter);

app.listen(PORT, ()=> {
    console.log(`App is running at port ${PORT}`)
})