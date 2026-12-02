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

        res.status(501).json({ error: "Signup not implemented yet" })
    } catch (err) {
        res.status(500).json({ error: "Signup failed" })
    }
})

module.exports = router