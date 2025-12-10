const express = require("express")
const userMiddleware = require('../middleware/user.middleware')
const {createTask,getTasks,getSingleTask,updateTask,deleteTask} = require('../controllers/task.controller')

const router = express.Router()

router.post('/tasks',userMiddleware,createTask)
router.get('/tasks',userMiddleware,getTasks)
router.get('/tasks/:id',userMiddleware,getSingleTask)
router.put('/tasks/:id',userMiddleware,updateTask)
router.delete('/tasks/:id',userMiddleware,deleteTask)

module.exports = router