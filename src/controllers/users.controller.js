import pool from "../config/db.js"
import * as bcrypt from "bcrypt"
import { userquery } from "../config/queries.js"
import { userValidation } from "../validation/validation.js"
import { ApiResponse, Helper } from "../helpers/responseHelper.js"

const searchUsers = async (searchTerm) => {
    const query = `SELECT id, name, email, created_at FROM users 
        WHERE name ILIKE $1 OR email ILIKE $1 ORDER BY created_at DESC`
    const result = await pool.query(query, [`%${searchTerm}%`])
    return result.rows
}

const createuser = async (req, res, next) => {
    try {
        const { value, error } = userValidation(req.body)
        if (error) return res.status(400).json(ApiResponse.error(
            "Validation error", 400, error.details)
        )
        const { name, email, password } = value
        const salt = 10
        const hashedPassword = await bcrypt.hash(password, salt)
        const { rows } = await pool.query(userquery.insert, [name, email, hashedPassword])

        const user = rows[0]
        delete user.password

        return res.status(201).json(ApiResponse.success(user, "User created", 201))
    } catch (err) {
        next(err)
    }
}

const getIduser = async (req, res, next) => {
    try {
        const { id } = req.params
        const { rows } = await pool.query(userquery.getId, [id])
        if (rows.length == 0) {
            return res.status(404).json(ApiResponse.error('User not found', 404))
        }
        res.status(200).json(ApiResponse.success(rows[0], "User found successfully"))
    } catch (err) {
        next(err)
    }
}

const getUserAll = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const { search } = req.query

        let users, totalCount

        if (search) {
            users = await searchUsers(search)
            totalCount = users.length
            const startIndex = (page - 1) * limit
            const endIndex = page * limit
            users = users.slice(startIndex, endIndex)
        } else {
            const { rows: countRows } = await pool.query("select count(*) from users")
            totalCount = parseInt(countRows[0].count)

            if (totalCount == 0) {
                return res.status(404).json(ApiResponse.error("Users not found", 404))
            }

            const q = Helper.pagquery('users', page, limit)
            const { rows: userRows } = await pool.query(q)
            users = userRows
        }

        return res.status(200).json(ApiResponse.paginated(
            users,
            {
                total: totalCount,
                page,
                limit,
                totalPages: Math.ceil(totalCount / limit)
            },
            "Users retrieved successfully"
        ))
    } catch (err) {
        next(err)
    }
}

const updateuser = async (req, res, next) => {
    try {
        const { id } = req.params
        const { value, error } = userValidation(req.body)
        if (error) return res.status(422).json(ApiResponse.error("Validation error", 422, error.details))

        const { name, email, password } = value
        const salt = 10
        const hashedPassword = await bcrypt.hash(password, salt)
        const { rows } = await pool.query(userquery.update, [name, email, hashedPassword, id])

        if (rows.length == 0) {
            return res.status(404).json(ApiResponse.error("User not found", 404))
        }

        const user = rows[0]
        delete user.password

        return res.status(200).json(ApiResponse.success(user, "User updated successfully"))
    } catch (err) {
        next(err)
    }
}

const deleteuser = async (req, res, next) => {
    try {
        const { id } = req.params
        const result = await pool.query(userquery.deleteuser, [id])
        if (result.rows.length == 0) {
            return res.status(404).json(ApiResponse.error('User not found', 404))
        }
        return res.status(200).json(ApiResponse.success(result.rows[0], "User successfully deleted"))
    } catch (err) {
        next(err)
    }
}

export { createuser, getUserAll, getIduser, updateuser, deleteuser }
