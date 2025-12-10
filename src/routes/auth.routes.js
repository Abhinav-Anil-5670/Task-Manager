const express = require('express')
const {registerController,loginController,meController} = require('../controllers/auth.controller')
const userMiddleware = require('../middleware/user.middleware')

const router = express.Router()

router.post('/register',registerController)
router.post('/login',loginController)
router.get('/me',userMiddleware,meController)

module.exports = router