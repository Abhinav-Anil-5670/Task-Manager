const userModel = require('../models/user.model')

const bcrypt = require('bcrypt')

const jwt = require('jsonwebtoken')

async function registerController(req,res) {
    try{
        const {email,username,password} = req.body

        const existingUser = await userModel.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser){

        if (existingUser.email === email && existingUser.username === username) {
        msg = "Email and username are already in use";
      } else if (existingUser.email === email) {
        msg = "Email is already in use";
      } else if (existingUser.username === username) {
        msg = "Username is already in use";
      }

      return res.status(409).json({ message: msg });
    }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const user = await userModel.create({
            email, username, password : hashedPassword
        })

        const token = jwt.sign({
            id : user._id
        },process.env.JWT_SECRET,{
        expiresIn : '5h'
    })

        res.cookie('token',token)

        res.status(201).json({
            message : "User Created",
            user : {
                _id : user._id,
                email : user.email
            }
        })
    }
    catch(err){
        console.log(err)
    }
}

async function loginController(req,res) {
    try{
        const {username, password} = req.body

    const user = await userModel.findOne({
        username
    })

    if(!user){
        return res.status(401).json({
            message : "User does not exist"
        })
    }

    const isMatch = await bcrypt.compare(password,user.password)

    if(!isMatch){
        return res.status(401).json({
            message : "Invalid Password, try again"
        })
    }

    const token = jwt.sign({
        id : user._id
    },process.env.JWT_SECRET,{
        expiresIn : '5h'
    })

    res.cookie('token',token)

    res.status(200).json({
        message : "User Logged In",
        user : {
            userId : user._id,
            email : user.email
        }
    })
    }
    catch(err){
        console.log(err)
        return res.status(500).json({
      message: "Internal server error"
    });
    }
    
}

async function meController(req,res) {

    try{
        const userId = req.user.id

    const user = await userModel.findById(userId).select("-password")

    if(!user){
        return res.status(404).json({
            message : "user not found"
        })
    }

    return res.status(200).json({
        user : {
            id : user._id,
            email : user.email,
            username : user.username,
            createdAt : user.createdAt
        }
    })
    }
    catch(err){
        console.error(err);
        return res.status(500).json({ message: 'Internal server error' });
    }
    
}

module.exports = {registerController,loginController,meController}