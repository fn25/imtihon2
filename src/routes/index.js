import { Router } from "express";
import UserRouter from "./user.route.js";
import BoardRouter from "./board.route.js";
import taskRouter from "./task.route.js";

import { login, register } from "../controllers/auth.controller.js";
import columns from "./column.route.js";

const MainRouter = Router()

MainRouter.use("/users", UserRouter)
MainRouter.use("/boards", BoardRouter)
MainRouter.use("/tasks", taskRouter)
MainRouter.post("/register", register)
MainRouter.post("/login", login)
MainRouter.use("/columns",columns)

export default MainRouter





