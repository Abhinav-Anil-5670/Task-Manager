const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema({
    owner : {
        type :  mongoose.Schema.Types.ObjectId,
        ref : "user",
        required: true
    },
    title : {
        required : true,
        type : String,

    },
    isCompleted : {
        type : Boolean,
        default : false
    },
    description : {
        type : String,
        default : ""
    }
},{
    timestamps : true
} )

const taskModel = mongoose.model("task",taskSchema)

module.exports = taskModel