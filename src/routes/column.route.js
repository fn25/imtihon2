import { Router } from "express";
import { createcolumn, deletecolumn, getAllcolumns, getIdcolumns, updatecolumns } from "../controllers/columns.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { validateUUID } from "../middleware/validation.middleware.js";

const columns = Router()

columns.use(authenticateToken)
columns.post('/', createcolumn)
columns.get('/', getAllcolumns)
columns.get('/:id', validateUUID(), getIdcolumns)
columns.put('/:id', validateUUID(), updatecolumns)
columns.delete("/:id", validateUUID(), deletecolumn)

export default columns




