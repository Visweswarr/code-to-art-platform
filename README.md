# CodeArt - Real-Time Code-to-Art Platform

A full-stack, real-time collaborative platform for creating art with code. Built with React, Node.js, Socket.io, and MongoDB.

**Created by Visweswar** 🎨✨

## Features

- 🎨 **Real-time Code Editor**: Write JavaScript code and see instant visual feedback
- 👥 **Collaborative Editing**: Work together with others in real-time
- 🔒 **Secure Code Execution**: Sandboxed code execution using vm2
- 💬 **Live Chat**: Communicate with collaborators while coding
- 📱 **Responsive Design**: Beautiful dark theme with Tailwind CSS
- 🔐 **User Authentication**: Secure JWT-based authentication
- 📊 **Art Gallery**: Browse and discover community-created art
- 🎯 **Version Control**: Track changes and collaborate effectively

## Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Tailwind CSS** - Utility-first CSS framework
- **Socket.io Client** - Real-time communication
- **CodeMirror** - Professional code editor
- **P5.js** - Creative coding library
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **vm2** - Secure code execution sandbox
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## Project Structure

```
code-to-art-platform/
├── backend/                 # Node.js/Express server
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Authentication middleware
│   ├── socket/             # Socket.io handlers
│   └── server.js           # Main server file
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── App.js          # Main app component
│   └── public/             # Static files
└── package.json            # Root package.json
```

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd code-to-art-platform
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/code-to-art
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   CLIENT_URL=http://localhost:3000
   NODE_ENV=development
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system or use a cloud service like MongoDB Atlas.

5. **Run the application**
   
   From the root directory:
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately:
   npm run server  # Backend on port 5000
   npm run client  # Frontend on port 3000
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:3000` to access the application.

## Usage

### Creating Your First Art Piece

1. **Register/Login**: Create an account or sign in
2. **Navigate to Editor**: Click "New Art" or go to `/editor`
3. **Write Code**: Use the code editor to write p5.js code
4. **See Results**: Your art will render in real-time on the canvas
5. **Collaborate**: Share your art piece and invite others to collaborate

### Example Code

```javascript
function setup() {
  createCanvas(400, 400);
  background(220);
}

function draw() {
  // Create a colorful circle that follows the mouse
  fill(random(255), random(255), random(255));
  ellipse(mouseX, mouseY, 20, 20);
}
```

### Collaboration Features

- **Real-time Code Sync**: See changes as others type
- **Live Chat**: Communicate with collaborators
- **Cursor Tracking**: See where others are editing
- **Permission System**: Control who can edit vs. view

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - Logout user

### Art Pieces
- `GET /api/artpieces` - Get user's art pieces
- `POST /api/artpieces` - Create new art piece
- `GET /api/artpieces/:id` - Get specific art piece
- `PUT /api/artpieces/:id` - Update art piece
- `DELETE /api/artpieces/:id` - Delete art piece

### Collaboration
- `POST /api/artpieces/:id/collaborators` - Add collaborator
- `DELETE /api/artpieces/:id/collaborators/:userId` - Remove collaborator

## Socket.io Events

### Client to Server
- `joinRoom` - Join an art piece room
- `codeUpdate` - Send code updates
- `cursorUpdate` - Send cursor position
- `chatMessage` - Send chat message
- `typing` - Send typing status

### Server to Client
- `roomJoined` - Confirm room join
- `userJoined` - Notify when user joins
- `userLeft` - Notify when user leaves
- `codeExecuted` - Send code execution results
- `newMessage` - Send chat message
- `cursorMoved` - Send cursor position updates

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Code Sandboxing**: vm2 for safe code execution
- **Rate Limiting**: Prevent abuse with express-rate-limit
- **CORS Protection**: Configured for security
- **Input Validation**: Express-validator for data validation

## Deployment

### Backend Deployment

1. Set up environment variables for production
2. Use a process manager like PM2
3. Set up MongoDB Atlas or self-hosted MongoDB
4. Configure reverse proxy (nginx)

### Frontend Deployment

1. Build the React app: `npm run build`
2. Deploy to Vercel, Netlify, or any static hosting
3. Update API endpoints for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, please open an issue on GitHub or contact the development team.

---

**Created by Visweswar** 🎨✨

**Happy Coding! 🎨✨** 