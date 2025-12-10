const taskModel = require("../models/task.model");
const mongoose = require("mongoose");

async function createTask(req, res) {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (typeof title !== "string") {
      return res.status(400).json({ message: "Title must be a string" });
    }

    if (title.trim().length === 0) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }

    const task = await taskModel.create({
      owner: req.user.id,
      title: title.trim(),
      description: description,
    });

    res.status(201).json({
      message: "Task Added",
      task: {
        id: task._id,
        title: task.title,
        description: task.description,
        createdAt: task.createdAt,
        isCompleted: task.isCompleted,
        owner: task.owner, //the id of the user, writing the task
        updatedAt: task.updatedAt,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Error, Task is not created",
    });
  }
}

// helper to safely escape user-provided search strings for RegExp
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getTasks(req, res) {
  try {
    const userId = req.user.id;

    // pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    // read optional query params
    const { isCompleted, search, sort } = req.query;

    // validate/convert isCompleted (if provided)
    let completedFilter;
    if (isCompleted !== undefined) {
      const v = String(isCompleted).trim().toLowerCase();
      if (v === "true" || v === "1") completedFilter = true;
      else if (v === "false" || v === "0") completedFilter = false;
      else {
        return res.status(400).json({ message: "isCompleted must be 'true' or 'false' (or 1/0)" });
      }
    }

    // build base filter (always restrict to owner)
    const filter = { owner: userId };
    if (completedFilter !== undefined) filter.isCompleted = completedFilter;

    // apply search (title OR description) if provided
    if (search && typeof search === "string" && search.trim().length > 0) {
      const escaped = escapeRegExp(search.trim());
      const regex = new RegExp(escaped, "i"); // case-insensitive
      filter.$or = [{ title: regex }, { description: regex }];
    }

    // SORTING: parse sort param like "createdAt:desc" or "title:asc"
    // limit allowed fields to prevent arbitrary sorting
    const ALLOWED_SORT_FIELDS = ["createdAt", "updatedAt", "title", "isCompleted"];
    let sortObj = { createdAt: -1 }; // default newest-first

    if (typeof sort === "string" && sort.trim().length > 0) {
      // support single field like "createdAt:asc" or "title:desc"
      const [fieldRaw, dirRaw] = sort.split(":");
      const field = fieldRaw ? fieldRaw.trim() : null;
      const dir = dirRaw ? dirRaw.trim().toLowerCase() : "desc";
      if (field && ALLOWED_SORT_FIELDS.includes(field)) {
        sortObj = { [field]: dir === "asc" ? 1 : -1 };
      } else {
        // invalid field — keep default. Optionally return 400 instead.
        // return res.status(400).json({ message: `Invalid sort field: ${field}` });
      }
    }

    // run count + paginated find in parallel
    const [total, tasks] = await Promise.all([
      taskModel.countDocuments(filter),
      taskModel
        .find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean()
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      tasks,
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    });
  } catch (err) {
    console.error("getTasks error:", err);
    return res.status(500).json({ message: "API Error" });
  }
}


async function getSingleTask(req, res) {
  try {
    const userID = req.user.id;
    const taskID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskID)) {
      return res.status(400).json({
        message: "Wrong Task ID",
      });
    }

    const task = await taskModel.findOne({
      $and: [{ owner: userID }, { _id: taskID }],
    });

    if (task == null) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      task: {
        id: task._id,
        title: task.title,
        isCompleted: task.isCompleted,
        description: task.description,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        owner: task.owner,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "API Error",
    });
  }
}

async function updateTask(req, res) {
  try {
    const userID = req.user.id;
    const taskID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskID)) {
      return res.status(400).json({
        message: "Wrong Task ID",
      });
    }

    const { title, description, isCompleted } = req.body;

    const task = await taskModel.findOne({
      $and: [{ owner: userID }, { _id: taskID }],
    });

    if (!task) {
      return res.status(404).json({
        message: "No task found",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string") {
        return res.status(400).json({ message: "Title must be a string" });
      }

      if (title.trim().length === 0) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }

      task.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res
          .status(400)
          .json({ message: "Description must be a string" });
      }

      task.description = description;
    }

    if (isCompleted !== undefined) {
      if (typeof isCompleted !== "boolean") {
        return res
          .status(400)
          .json({ message: "isCompleted must be a boolean" });
      }

      task.isCompleted = isCompleted;
    }

    await task.save();

    res.status(200).json({
      message: "Data Updated",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Erorr updating the task",
    });
  }
}

async function deleteTask(req, res) {
  try {
    const userID = req.user.id;
    const taskID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskID)) {
      return res.status(400).json({
        message: "Wrong Task ID",
      });
    }

    const task = await taskModel.findOne({
      $and: [{ owner: userID },{_id: taskID}],
    });

    if (!task) {
      return res.status(404).json({
        message: "No Task found",
      });
    }

    await task.deleteOne();

    return res.status(200).json({
      message : "Task Deleted"
    })
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "API Error",
    });
  }
}
module.exports = { createTask, getTasks, getSingleTask, updateTask, deleteTask };
