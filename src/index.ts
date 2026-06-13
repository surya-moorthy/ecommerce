import express, { type Request, type Response } from "express"
import {router as authRouter} from "@/auth/auth"
import {router as productRouter} from "@/product/product"
import {router as categoryRouter} from "@/category/category"

const PORT = process.env.PORT;
const app = express();

app.use(express.json());

app.use('/auth', authRouter);
app.use('/products',productRouter);
app.use("/categories",categoryRouter);

app.listen(PORT, ()=> {
    console.log(`App is running at port ${PORT}`)
})