const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()

router.post("/signup", async (req, res) => {
    try {
        const { name, username, email, password, securityAnswer } = req.body

        if (!name || !username || !email || !password || !securityAnswer) {
            return res.status(400).json({ error: "All fields are required" })
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() })

        if (existingUser) {
            return res.status(409).json({ error: "Email already registered" })
        }

        const passwordHash = await bcrypt.hash(password, 12)
        const securityAnswerHash = await bcrypt.hash(securityAnswer, 12)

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
            message: "Signup successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ error: "Email already registered" })
        }

        res.status(500).json({ error: "Signup failed" })
    }
})

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" })
        }

        const user = await User.findOne({ email: email.toLowerCase() })
        const validPassword = user && await bcrypt.compare(password, user.passwordHash)

        if (!validPassword) {
            return res.status(401).json({ error: "Invalid email or password" })
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        res.status(500).json({ error: "Login failed" })
    }
})

module.exports = router