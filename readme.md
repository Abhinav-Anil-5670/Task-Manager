# 🚀 Task Manager API – Backend

A full-featured Task Manager API designed for a MERN project. Implements JWT authentication, secure user operations, and advanced task querying including Pagination, Searching, Filtering, Sorting, and Full CRUD.

Built with **Node.js, Express, MongoDB, and Mongoose**.

---

## 📌 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Environment Variables](#-environment-variables)
- [Installation & Running](#-installation--running)
- [Authentication Endpoints](#-authentication-endpoints)
- [Task Endpoints](#-task-endpoints)
- [Pagination, Search, Filter, Sorting](#-pagination-search-filter-sorting)
- [Error Responses](#-error-responses)

---

## ✨ Features

### 🔐 Authentication
- Register new users
- Login with JWT cookies
- Protected routes via middleware
- Get authenticated user details (`/me`)

### 📝 Task Management
- Create tasks
- Get all tasks
- Get a specific task
- Update tasks
- Delete tasks

### 🔎 Advanced Querying
- **Pagination**
- **Search** (title + description)
- **Filter** by completion status
- **Sort** by fields (e.g., `createdAt`, `updatedAt`, `title`, `isCompleted`)

---

## 🛠 Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Node.js** | Server runtime |
| **Express** | API framework |
| **MongoDB** | Database |
| **Mongoose** | ODM |
| **JWT** | Authentication |
| **bcrypt** | Password hashing |
| **cookie-parser** | Read JWT from cookies |
| **dotenv** | Environment variables |
| **nodemon** | Dev auto-reload |

---

## 📁 Project Structure

project/
│
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── tasks.controller.js
│   ├── middleware/
│   │   └── user.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   └── task.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── post.routes.js
│   └── server.js
│
├── .env
├── package.json
└── README.md

---

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
MONGO_URL=your_mongodb_uri_here
JWT_SECRET=your_jwt_secret_here
```

---


## Installation & Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>

2. Install dependencies:
   ```bash
   npm install

3. Start the development server::
   ```bash
   npm start 

---

## For API DOCS

    ```bash
    http://localhost:3000/docs

