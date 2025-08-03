const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true
  },
  version: {
    type: Number,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  description: {
    type: String,
    maxlength: 500
  }
});

const artPieceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 1000,
    default: ''
  },
  code: {
    type: String,
    required: true,
    default: `function setup() {
  createCanvas(400, 400);
  background(220);
}

function draw() {
  // Your code here
  ellipse(mouseX, mouseY, 20, 20);
}`
  },
  currentVersion: {
    type: Number,
    default: 1
  },
  versionHistory: [versionSchema],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor', 'admin'],
      default: 'viewer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 20
  }],
  thumbnail: {
    type: String,
    default: ''
  },
  viewCount: {
    type: Number,
    default: 0
  },
  likeCount: {
    type: Number,
    default: 0
  },
  roomId: {
    type: String,
    unique: true,
    required: true
  }
}, {
  timestamps: true
});

// Index for better query performance
artPieceSchema.index({ creator: 1, createdAt: -1 });
artPieceSchema.index({ isPublic: 1, createdAt: -1 });
artPieceSchema.index({ tags: 1 });

// Method to add a new version
artPieceSchema.methods.addVersion = function(code, userId, description = '') {
  const newVersion = {
    code,
    version: this.currentVersion + 1,
    createdBy: userId,
    description
  };
  
  this.versionHistory.push(newVersion);
  this.currentVersion = newVersion.version;
  this.code = code;
  
  return this.save();
};

// Method to add collaborator
artPieceSchema.methods.addCollaborator = function(userId, role = 'viewer') {
  const existingCollaborator = this.collaborators.find(
    collab => collab.user.toString() === userId.toString()
  );
  
  if (existingCollaborator) {
    existingCollaborator.role = role;
  } else {
    this.collaborators.push({
      user: userId,
      role
    });
  }
  
  return this.save();
};

// Method to check if user has access
artPieceSchema.methods.hasAccess = function(userId) {
  if (this.creator.toString() === userId.toString()) return true;
  if (this.isPublic) return true;
  
  return this.collaborators.some(
    collab => collab.user.toString() === userId.toString()
  );
};

// Method to check if user can edit
artPieceSchema.methods.canEdit = function(userId) {
  if (this.creator.toString() === userId.toString()) return true;
  
  const collaborator = this.collaborators.find(
    collab => collab.user.toString() === userId.toString()
  );
  
  return collaborator && ['editor', 'admin'].includes(collaborator.role);
};

module.exports = mongoose.model('ArtPiece', artPieceSchema); 