const express = require("express")
const { signUp, login, getUser, verify, testAuth } = require("../controllers/user.controller")

const router = express.Router()

// Public routes
router.post('/signup', signUp)
router.post('/login', login)

// Protected routes (need token)
router.get('/test-auth', verify, testAuth)  // Test if auth works
router.get('/profile', verify, getUser)     // Get current user's profile
router.get('/get-user/:id', verify, getUser) // Get any user by ID (if you need it)

module.exports = router