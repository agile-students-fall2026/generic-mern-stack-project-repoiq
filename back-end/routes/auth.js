const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()

router.post("/signup", async (req, res) => {
    try {
        const { name, username = name, email, password, securityAnswer } = req.body

        if (!name || !username || !email || !password || !securityAnswer) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
                error: "All fields are required",
            })
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
                error: "Email already registered",
            })
        }

        const passwordHash = await bcrypt.hash(password, 12)
        const securityAnswerHash = await bcrypt.hash(securityAnswer.trim().toLowerCase(), 12)

        const user = await User.create({
            name,
            username,
            email: email.toLowerCase(),
            passwordHash,
            securityAnswerHash
        })
        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )
        res.status(201).json({
            success: true,
            message: "Signup successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
                error: "Email already registered",
            })
        }

        return res.status(500).json({
            success: false,
            message: "Signup failed",
            error: "Signup failed",
        })
    }
})

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
                error: "Email and password are required",
            })
        }

        const user = await User.findOne({ email: email.toLowerCase() })
        const validPassword = user && await bcrypt.compare(password, user.passwordHash)

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
                error: "Invalid email or password",
                })
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )

        res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Login failed",
            error: "Login failed",
        })
    }
})

module.exports = router