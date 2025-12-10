const jwt = require('jsonwebtoken')

async function tokenVerify(req,res,next){
    const token = req.cookies.token

    if(!token){
        return res.status(401).json({
            message : "No Token"
        })
    }

    try{
        const decodedToken = jwt.verify(token,process.env.JWT_SECRET)

        if(decodedToken.id){
            req.user = {
                id : decodedToken.id
            } //user._id is stored, we can fetch user data, when ever required using req.user.id
        }
        else{
            return res.status(401).json({
                message : "Invalid Token"
            })
        }
        next()
    }
    catch(err){
        return res.json({
            message : err.message
        })
    }
}

module.exports = tokenVerify