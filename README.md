# Socket Chat App Simulation

A simple real-time chat application built with a vanilla JavaScript frontend and a Node.js backend using Express, Socket.IO, and MongoDB.

## Overview

This project simulates one-to-one messaging between registered users.

- Users log in with email and password.
- The frontend fetches all other users after login.
- Selecting a user opens a shared room based on both user IDs.
- Messages are sent in real time with Socket.IO.
- Messages are also stored in MongoDB and loaded again when a room is opened.
- A typing indicator is broadcast while the other user is typing.

## Tech Stack

### Frontend

- HTML
- CSS
- Vanilla JavaScript
- Bootstrap 5
- Socket.IO client

### Backend

- Node.js
- Express
- Socket.IO
- MongoDB
- Mongoose
- JSON Web Token (`jsonwebtoken`)
- CORS

## Project Structure

```text
.
|-- Backend
|   |-- src
|   |   |-- common
|   |   |   `-- middleware
|   |   |       `-- auth.js
|   |   |-- database
|   |   |   |-- connection.js
|   |   |   `-- models
|   |   |       |-- messages.model.js
|   |   |       `-- users.model.js
|   |   |-- module
|   |   |   |-- auth
|   |   |   |   `-- auth.controller.js
|   |   |   |-- messages
|   |   |   |   `-- message.controller.js
|   |   |   `-- users
|   |   |       `-- users.controller.js
|   |   |-- app.controller.js
|   |   `-- main.js
|   `-- package.json
`-- Frontend
    |-- app.js
    |-- index.html
    `-- style.css
```

## How It Works

1. A user logs in through the frontend form.
2. The backend returns a JWT token and the logged-in user ID.
3. The frontend stores both values in `localStorage`.
4. The frontend requests all users except the current one.
5. When a user card is selected, a room ID is created using both user IDs in sorted order.
6. The client joins that room through Socket.IO.
7. Existing messages for that room are fetched from MongoDB.
8. New messages are emitted in real time and also saved through the REST API.

## Backend API

Base URL: `http://localhost:3000`

### Auth

#### `POST /auth/signup`

Create a new user.

Request body:

```json
{
  "name": "Ali",
  "email": "ali@example.com",
  "password": "123456"
}
```

#### `POST /auth/login`

Log in and receive a token.

Request body:

```json
{
  "email": "ali@example.com",
  "password": "123456"
}
```

Response example:

```json
{
  "message": "login success",
  "token": "your-jwt-token",
  "userId": "user-id"
}
```

### Users

#### `GET /users`

Returns all users except the authenticated user.

Required header:

```text
token: <jwt-token>
```

### Messages

#### `POST /messages`

Save a message in the database.

Required header:

```text
token: <jwt-token>
```

Request body:

```json
{
  "content": "Hello",
  "receiverId": "receiver-user-id",
  "roomId": "userA_userB"
}
```

#### `GET /messages/:roomId`

Fetch all messages in a room sorted by creation time.

Required header:

```text
token: <jwt-token>
```

## Socket Events

### Client emits

- `joinRoom`
- `leaveRoom`
- `sendMessage`
- `typingIndicator`
- `notTyping`

### Server emits

- `receiveMessage`
- `isTyping`
- `isNotTyping`

## Database

The backend currently connects to a local MongoDB instance using:

```text
mongodb://localhost:27017/socketDB
```

Make sure MongoDB is running before starting the backend.

## Running the Project

### 1. Start MongoDB

Run your local MongoDB server on the default port `27017`.

### 2. Start the backend

```bash
cd Backend
npm install
npm start
```

The backend runs on:

```text
http://localhost:3000
```

### 3. Start the frontend

Open `Frontend/index.html` in your browser.

For a smoother experience, you can also serve the `Frontend` folder using any simple static server.

## Notes

- Authentication uses a custom `token` request header.
- Passwords are stored in plain text in the current implementation.
- The JWT secret is hard-coded in the source.
- The frontend currently provides a login flow only. If you need users, create them first through `POST /auth/signup`.
- CORS is enabled for development.

## Possible Improvements

- Hash passwords with `bcrypt`
- Move secrets and database configuration to environment variables
- Add validation and better error handling
- Add signup to the frontend
- Improve message UI and user profile display
- Add online/offline presence
- Add automated tests

## Author

NTI Backend training project.
