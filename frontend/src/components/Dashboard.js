import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Palette, 
  Clock, 
  Eye, 
  Heart, 
  Search,
  Filter,
  Grid,
  List
} from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [artPieces, setArtPieces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const loadArtPieces = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/artpieces');
        setArtPieces(response.data.artPieces);
      } catch (error) {
        console.error('Error loading art pieces:', error);
      } finally {
        setLoading(false);
      }
    };

    loadArtPieces();
  }, []);

  const filteredArtPieces = artPieces.filter(piece =>
    piece.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    piece.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: artPieces.length,
    public: artPieces.filter(p => p.isPublic).length,
    views: artPieces.reduce((sum, p) => sum + p.viewCount, 0),
    likes: artPieces.reduce((sum, p) => sum + p.likeCount, 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-gray-400">
            Create, collaborate, and explore amazing code-generated art
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Pieces</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
              <Palette className="w-8 h-8 text-primary-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Public Pieces</p>
                <p className="text-2xl font-bold text-white">{stats.public}</p>
              </div>
              <Eye className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Views</p>
                <p className="text-2xl font-bold text-white">{stats.views}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold text-white">{stats.likes}</p>
              </div>
              <Heart className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link
              to="/editor"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Art</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search art pieces..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 w-64"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-dark-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors duration-200 ${
                  viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors duration-200 ${
                  viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Art Pieces Grid/List */}
        {filteredArtPieces.length === 0 ? (
          <div className="text-center py-12">
            <Palette className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              {searchTerm ? 'No art pieces found' : 'No art pieces yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Create your first piece of code-generated art!'
              }
            </p>
            {!searchTerm && (
              <Link to="/editor" className="btn-primary">
                Create Your First Art Piece
              </Link>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredArtPieces.map((piece) => (
              <Link
                key={piece._id}
                to={`/editor/${piece._id}`}
                className={`card hover:bg-dark-700 transition-colors duration-200 ${
                  viewMode === 'list' ? 'flex items-center space-x-4' : ''
                }`}
              >
                {viewMode === 'grid' ? (
                  <>
                    <div className="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                      <Palette className="w-12 h-12 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {piece.title}
                      </h3>
                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {piece.description || 'No description'}
                      </p>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{new Date(piece.createdAt).toLocaleDateString()}</span>
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center space-x-1">
                            <Eye className="w-4 h-4" />
                            <span>{piece.viewCount}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Heart className="w-4 h-4" />
                            <span>{piece.likeCount}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Palette className="w-8 h-8 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {piece.title}
                      </h3>
                      <p className="text-gray-400 text-sm mb-2">
                        {piece.description || 'No description'}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>{new Date(piece.createdAt).toLocaleDateString()}</span>
                        <span className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{piece.viewCount}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Heart className="w-4 h-4" />
                          <span>{piece.likeCount}</span>
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 