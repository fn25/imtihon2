import pool from "../config/db.js"
import { ApiResponse } from "../helpers/responseHelper.js"
import { columnValidation, columnupdate } from "../validation/validation.js"

export const createcolumn = async (req, res, next) => {
    try {
        const { value, error } = columnValidation(req.body)
        if (error) return res.status(400).json(ApiResponse.error("Validation error", 400, error.details))
        const { title, boardId, order_s } = value
        const { rows } = await pool.query("insert into columns(title,boardId,order_s) values($1,$2,$3) returning *", [title, boardId, order_s])
        return res.status(201).json(ApiResponse.success(rows[0], "column created", 201))
    } catch (err) {
        next(err)
    }
}

export const getIdcolumns = async (req, res, next) => {
    try {
        const { id } = req.params
        const result = await pool.query("select * from columns where id=$1", [id])
        if (result.rows.length == 0) {
            return res.status(404).json(ApiResponse.error("column not found", 404))
        }
        res.status(200).json(ApiResponse.success(result.rows[0], "column found successfully"))
    } catch (err) {
        next(err)
    }
}

export const deletecolumn = async (req, res, next) => {
    try {
        const { id } = req.params
        const result = await pool.query("delete from columns where id=$1 returning *", [id])
        if (result.rows.length == 0) {
            return res.status(404).json(ApiResponse.error('column not found', 404))
        }
        return res.status(200).json(ApiResponse.success(result.rows[0], "column successfully deleted"))
    } catch (err) {
        next(err)
    }
}

export const getAllcolumns = async (req, res, next) => {
    try {
        const { search } = req.query
        let result

        if (search) {
            result = await pool.query(
                "SELECT * FROM columns WHERE title ILIKE $1 ORDER BY created_at DESC",
                [`%${search}%`]
            )
        } else {
            result = await pool.query("SELECT * FROM columns ORDER BY created_at DESC")
        }

        res.status(200).json(ApiResponse.success(result.rows, "columns retrieved successfully"))
    } catch (err) {
        next(err)
    }
}

export const updatecolumns = async (req, res, next) => {
    try {
        const { id } = req.params
        const { value, error } = columnupdate(req.body)
        if (error) return res.status(422).json(ApiResponse.error("Validation error", 422, error.details))

        const { title, boardId, order_s } = value
        const result = await pool.query(
            "UPDATE columns SET title=COALESCE($1,title), boardId=COALESCE($2,boardId), order_s=COALESCE($3,order_s) WHERE id=$4 RETURNING *",
            [title, boardId, order_s, id]
        )

        if (result.rows.length == 0) {
            return res.status(404).json(ApiResponse.error("column not found", 404))
        }

        return res.status(200).json(ApiResponse.success(result.rows[0], "column updated successfully"))
    } catch (err) {
        next(err)
    }
}
