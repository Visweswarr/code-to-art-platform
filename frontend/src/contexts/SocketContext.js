import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (user) {
      // Create socket connection
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.close();
      };
    } else {
      // Disconnect if no user
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [user]);

  const joinRoom = (roomId) => {
    if (socket && user) {
      socket.emit('joinRoom', { roomId, userId: user._id });
    }
  };

  const leaveRoom = (roomId) => {
    if (socket) {
      socket.emit('leaveRoom', { roomId });
    }
  };

  const sendCodeUpdate = (roomId, code) => {
    if (socket && user) {
      socket.emit('codeUpdate', { roomId, code, userId: user._id });
    }
  };

  const sendCursorUpdate = (roomId, position) => {
    if (socket && user) {
      socket.emit('cursorUpdate', { roomId, position, userId: user._id });
    }
  };

  const sendChatMessage = (roomId, message) => {
    if (socket && user) {
      socket.emit('chatMessage', { roomId, message, userId: user._id });
    }
  };

  const sendTypingStatus = (roomId, isTyping) => {
    if (socket && user) {
      socket.emit('typing', { roomId, userId: user._id, isTyping });
    }
  };

  const value = {
    socket,
    isConnected,
    joinRoom,
    leaveRoom,
    sendCodeUpdate,
    sendCursorUpdate,
    sendChatMessage,
    sendTypingStatus
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}; 