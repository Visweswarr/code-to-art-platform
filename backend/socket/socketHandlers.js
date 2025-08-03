const { VM } = require('vm2');
const ArtPiece = require('../models/ArtPiece');
const User = require('../models/User');

// Store active rooms and their participants
const activeRooms = new Map();

const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join art room
    socket.on('joinRoom', async (data) => {
      try {
        const { roomId, userId } = data;
        
        // Verify user has access to this art piece
        const artPiece = await ArtPiece.findOne({ roomId });
        if (!artPiece) {
          socket.emit('error', { message: 'Art piece not found' });
          return;
        }

        // Check if user has access (simplified for demo - in production, verify JWT)
        if (!artPiece.isPublic && artPiece.creator.toString() !== userId) {
          const hasAccess = artPiece.collaborators.some(
            collab => collab.user.toString() === userId
          );
          if (!hasAccess) {
            socket.emit('error', { message: 'Access denied' });
            return;
          }
        }

        // Join the room
        socket.join(roomId);
        
        // Add to active rooms
        if (!activeRooms.has(roomId)) {
          activeRooms.set(roomId, new Set());
        }
        activeRooms.get(roomId).add(socket.id);

        // Get user info
        const user = await User.findById(userId);
        
        // Notify others in the room
        socket.to(roomId).emit('userJoined', {
          userId,
          username: user?.username || 'Anonymous',
          socketId: socket.id
        });

        // Send current art piece data
        socket.emit('roomJoined', {
          artPiece: {
            id: artPiece._id,
            title: artPiece.title,
            code: artPiece.code,
            creator: artPiece.creator,
            collaborators: artPiece.collaborators
          },
          participants: Array.from(activeRooms.get(roomId) || []).length
        });

        console.log(`User ${userId} joined room ${roomId}`);
      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Handle code updates
    socket.on('codeUpdate', async (data) => {
      try {
        const { roomId, code, userId } = data;
        
        // Find the art piece
        const artPiece = await ArtPiece.findOne({ roomId });
        if (!artPiece) {
          socket.emit('error', { message: 'Art piece not found' });
          return;
        }

        // Check if user can edit
        if (!artPiece.canEdit(userId)) {
          socket.emit('error', { message: 'You do not have permission to edit this art piece' });
          return;
        }

        // Execute code in secure sandbox
        const result = await executeCodeSafely(code);
        
        // Broadcast the result to all users in the room
        io.to(roomId).emit('codeExecuted', {
          code,
          result,
          executedBy: userId,
          timestamp: new Date().toISOString()
        });

        // Save to database (optional - you might want to debounce this)
        if (result.success) {
          artPiece.code = code;
          await artPiece.save();
        }

      } catch (error) {
        console.error('Code update error:', error);
        socket.emit('error', { message: 'Failed to execute code' });
      }
    });

    // Handle cursor position updates
    socket.on('cursorUpdate', (data) => {
      const { roomId, position, userId } = data;
      socket.to(roomId).emit('cursorMoved', {
        userId,
        position,
        timestamp: new Date().toISOString()
      });
    });

    // Handle chat messages
    socket.on('chatMessage', async (data) => {
      try {
        const { roomId, message, userId } = data;
        
        const user = await User.findById(userId);
        if (!user) {
          socket.emit('error', { message: 'User not found' });
          return;
        }

        io.to(roomId).emit('newMessage', {
          userId,
          username: user.username,
          message,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Chat message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle user typing
    socket.on('typing', (data) => {
      const { roomId, userId, isTyping } = data;
      socket.to(roomId).emit('userTyping', {
        userId,
        isTyping,
        timestamp: new Date().toISOString()
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      
      // Remove from active rooms
      for (const [roomId, participants] of activeRooms.entries()) {
        if (participants.has(socket.id)) {
          participants.delete(socket.id);
          
          // Notify others in the room
          socket.to(roomId).emit('userLeft', {
            socketId: socket.id,
            participantsCount: participants.size
          });
          
          // Clean up empty rooms
          if (participants.size === 0) {
            activeRooms.delete(roomId);
          }
        }
      }
    });
  });
};

// Secure code execution using vm2
const executeCodeSafely = async (code) => {
  try {
    // Create a secure sandbox
    const vm = new VM({
      timeout: 5000, // 5 second timeout
      sandbox: {
        // p5.js functions (simplified for demo)
        createCanvas: (width, height) => ({ width, height }),
        background: (color) => ({ type: 'background', color }),
        fill: (color) => ({ type: 'fill', color }),
        stroke: (color) => ({ type: 'stroke', color }),
        noStroke: () => ({ type: 'noStroke' }),
        noFill: () => ({ type: 'noFill' }),
        ellipse: (x, y, w, h) => ({ type: 'ellipse', x, y, w, h }),
        rect: (x, y, w, h) => ({ type: 'rect', x, y, w, h }),
        line: (x1, y1, x2, y2) => ({ type: 'line', x1, y1, x2, y2 }),
        triangle: (x1, y1, x2, y2, x3, y3) => ({ type: 'triangle', x1, y1, x2, y2, x3, y3 }),
        text: (str, x, y) => ({ type: 'text', str, x, y }),
        textSize: (size) => ({ type: 'textSize', size }),
        textAlign: (align) => ({ type: 'textAlign', align }),
        random: (min, max) => Math.random() * (max - min) + min,
        map: (value, start1, stop1, start2, stop2) => {
          return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
        },
        mouseX: 200,
        mouseY: 200,
        width: 400,
        height: 400,
        frameCount: 0,
        // Math functions
        Math: {
          PI: Math.PI,
          sin: Math.sin,
          cos: Math.cos,
          tan: Math.tan,
          abs: Math.abs,
          floor: Math.floor,
          ceil: Math.ceil,
          round: Math.round,
          sqrt: Math.sqrt,
          pow: Math.pow,
          min: Math.min,
          max: Math.max,
          random: Math.random
        },
        // Console for debugging (will be captured)
        console: {
          log: (...args) => args.join(' '),
          error: (...args) => args.join(' ')
        }
      }
    });

    // Execute the code
    const result = vm.run(code);
    
    return {
      success: true,
      output: result,
      error: null
    };
  } catch (error) {
    return {
      success: false,
      output: null,
      error: error.message
    };
  }
};

module.exports = { setupSocketHandlers, executeCodeSafely }; 