import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import CodeEditor from './editor/CodeEditor';
import ArtCanvas from './editor/ArtCanvas';
import CollaborationPanel from './editor/CollaborationPanel';
import { 
  Save, 
  Play, 
  Users, 
  Settings, 
  ArrowLeft,
  Share,
  Eye,
  EyeOff
} from 'lucide-react';
import axios from 'axios';

const ArtEditor = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom, sendCodeUpdate, isConnected } = useSocket();
  const navigate = useNavigate();
  
  const [artPiece, setArtPiece] = useState(null);
  const [code, setCode] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [showCollaboration, setShowCollaboration] = useState(false);
  const [showCanvas, setShowCanvas] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  
  const codeUpdateTimeoutRef = useRef(null);

  // Load art piece data
  useEffect(() => {
    const loadArtPiece = async () => {
      try {
        setLoading(true);
        if (id) {
          const response = await axios.get(`/api/artpieces/${id}`);
          setArtPiece(response.data.artPiece);
          setCode(response.data.artPiece.code);
        } else {
          // Create new art piece
          setArtPiece({
            title: 'Untitled Art Piece',
            code: `function setup() {
  createCanvas(400, 400);
  background(220);
}

function draw() {
  // Your code here
  ellipse(mouseX, mouseY, 20, 20);
}`,
            roomId: null
          });
          setCode(`function setup() {
  createCanvas(400, 400);
  background(220);
}

function draw() {
  // Your code here
  ellipse(mouseX, mouseY, 20, 20);
}`);
        }
      } catch (error) {
        console.error('Error loading art piece:', error);
        setError('Failed to load art piece');
      } finally {
        setLoading(false);
      }
    };

    loadArtPiece();
  }, [id]);

  // Join room when art piece is loaded
  useEffect(() => {
    if (artPiece && artPiece.roomId && isConnected) {
      joinRoom(artPiece.roomId);
      
      // Listen for socket events
      if (socket) {
        socket.on('roomJoined', (data) => {
          setParticipants(data.participants || 1);
        });

        socket.on('userJoined', (data) => {
          setParticipants(prev => prev + 1);
        });

        socket.on('userLeft', (data) => {
          setParticipants(prev => Math.max(0, prev - 1));
        });

        socket.on('codeExecuted', (data) => {
          // Handle real-time code execution results
          console.log('Code executed:', data);
        });

        socket.on('newMessage', (data) => {
          setMessages(prev => [...prev, data]);
        });

        socket.on('error', (data) => {
          setError(data.message);
        });
      }

      return () => {
        if (artPiece.roomId) {
          leaveRoom(artPiece.roomId);
        }
      };
    }
  }, [artPiece, isConnected, socket, joinRoom, leaveRoom]);

  // Debounced code update
  useEffect(() => {
    if (codeUpdateTimeoutRef.current) {
      clearTimeout(codeUpdateTimeoutRef.current);
    }

    if (artPiece && artPiece.roomId) {
      codeUpdateTimeoutRef.current = setTimeout(() => {
        sendCodeUpdate(artPiece.roomId, code);
      }, 1000);
    }

    return () => {
      if (codeUpdateTimeoutRef.current) {
        clearTimeout(codeUpdateTimeoutRef.current);
      }
    };
  }, [code, artPiece, sendCodeUpdate]);

  const handleSave = async () => {
    try {
      if (id) {
        await axios.put(`/api/artpieces/${id}`, {
          code,
          title: artPiece.title
        });
      } else {
        const response = await axios.post('/api/artpieces', {
          title: artPiece.title,
          code,
          isPublic: false
        });
        navigate(`/editor/${response.data.artPiece._id}`);
        return;
      }
    } catch (error) {
      console.error('Error saving art piece:', error);
      setError('Failed to save art piece');
    }
  };

  const handleExecute = () => {
    setIsExecuting(true);
    // Code execution is handled by the ArtCanvas component
    setTimeout(() => setIsExecuting(false), 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <div className="bg-dark-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-white">
            {artPiece?.title || 'Untitled Art Piece'}
          </h1>
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <Users className="w-4 h-4" />
            <span>{participants} online</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCanvas(!showCanvas)}
            className="btn-secondary flex items-center space-x-2"
          >
            {showCanvas ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>Canvas</span>
          </button>
          
          <button
            onClick={() => setShowCollaboration(!showCollaboration)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>Collaboration</span>
          </button>

          <button
            onClick={handleExecute}
            disabled={isExecuting}
            className="btn-primary flex items-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>Run</span>
          </button>

          <button
            onClick={handleSave}
            className="btn-primary flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Code Editor */}
        <div className={`${showCanvas ? 'w-1/2' : 'w-full'} bg-dark-800 border-r border-gray-700`}>
          <CodeEditor
            code={code}
            onChange={setCode}
            language="javascript"
          />
        </div>

        {/* Canvas and Collaboration */}
        {showCanvas && (
          <div className="w-1/2 flex flex-col">
            {/* Canvas */}
            <div className="flex-1 bg-white p-4">
              <ArtCanvas code={code} />
            </div>

            {/* Collaboration Panel */}
            {showCollaboration && (
              <CollaborationPanel
                messages={messages}
                participants={participants}
                onSendMessage={(message) => {
                  if (artPiece?.roomId) {
                    socket?.emit('chatMessage', {
                      roomId: artPiece.roomId,
                      message,
                      userId: user._id
                    });
                  }
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtEditor; 