const express = require('express');
const { body, validationResult } = require('express-validator');
const ArtPiece = require('../models/ArtPiece');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Create new art piece
router.post('/', auth, [
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('code')
    .optional()
    .isString()
    .withMessage('Code must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, code, isPublic, tags } = req.body;

    const artPiece = new ArtPiece({
      title,
      description: description || '',
      code: code || ArtPiece.schema.path('code').defaultValue,
      creator: req.user.userId,
      isPublic: isPublic || false,
      tags: tags || [],
      roomId: uuidv4()
    });

    await artPiece.save();

    res.status(201).json({
      message: 'Art piece created successfully',
      artPiece
    });
  } catch (error) {
    console.error('Create art piece error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all art pieces (public and user's own)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', tags = [] } = req.query;
    const skip = (page - 1) * limit;

    let query = {
      $or: [
        { creator: req.user.userId },
        { isPublic: true },
        { 'collaborators.user': req.user.userId }
      ]
    };

    if (search) {
      query.$and = [{
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      }];
    }

    if (tags.length > 0) {
      query.tags = { $in: tags };
    }

    const artPieces = await ArtPiece.find(query)
      .populate('creator', 'username avatar')
      .populate('collaborators.user', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ArtPiece.countDocuments(query);

    res.json({
      artPieces,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get art pieces error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single art piece by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const artPiece = await ArtPiece.findById(req.params.id)
      .populate('creator', 'username avatar bio')
      .populate('collaborators.user', 'username avatar')
      .populate('versionHistory.createdBy', 'username');

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    // Check if user has access
    if (!artPiece.hasAccess(req.user.userId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Increment view count
    artPiece.viewCount += 1;
    await artPiece.save();

    res.json({ artPiece });
  } catch (error) {
    console.error('Get art piece error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update art piece
router.put('/:id', auth, [
  body('title')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('code')
    .optional()
    .isString()
    .withMessage('Code must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const artPiece = await ArtPiece.findById(req.params.id);

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    // Check if user can edit
    if (!artPiece.canEdit(req.user.userId)) {
      return res.status(403).json({ message: 'You do not have permission to edit this art piece' });
    }

    const { title, description, code, isPublic, tags } = req.body;

    if (title !== undefined) artPiece.title = title;
    if (description !== undefined) artPiece.description = description;
    if (isPublic !== undefined) artPiece.isPublic = isPublic;
    if (tags !== undefined) artPiece.tags = tags;

    // If code is updated, create a new version
    if (code !== undefined && code !== artPiece.code) {
      await artPiece.addVersion(code, req.user.userId, 'Code updated');
    }

    await artPiece.save();

    res.json({
      message: 'Art piece updated successfully',
      artPiece
    });
  } catch (error) {
    console.error('Update art piece error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete art piece
router.delete('/:id', auth, async (req, res) => {
  try {
    const artPiece = await ArtPiece.findById(req.params.id);

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    // Only creator can delete
    if (artPiece.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Only the creator can delete this art piece' });
    }

    await ArtPiece.findByIdAndDelete(req.params.id);

    res.json({ message: 'Art piece deleted successfully' });
  } catch (error) {
    console.error('Delete art piece error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add collaborator
router.post('/:id/collaborators', auth, [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('role')
    .isIn(['viewer', 'editor', 'admin'])
    .withMessage('Role must be viewer, editor, or admin')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const artPiece = await ArtPiece.findById(req.params.id);

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    // Only creator or admin can add collaborators
    if (!artPiece.canEdit(req.user.userId)) {
      return res.status(403).json({ message: 'You do not have permission to add collaborators' });
    }

    const { userId, role } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await artPiece.addCollaborator(userId, role);

    res.json({
      message: 'Collaborator added successfully',
      artPiece
    });
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove collaborator
router.delete('/:id/collaborators/:userId', auth, async (req, res) => {
  try {
    const artPiece = await ArtPiece.findById(req.params.id);

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    // Only creator or admin can remove collaborators
    if (!artPiece.canEdit(req.user.userId)) {
      return res.status(403).json({ message: 'You do not have permission to remove collaborators' });
    }

    artPiece.collaborators = artPiece.collaborators.filter(
      collab => collab.user.toString() !== req.params.userId
    );

    await artPiece.save();

    res.json({
      message: 'Collaborator removed successfully',
      artPiece
    });
  } catch (error) {
    console.error('Remove collaborator error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get version history
router.get('/:id/versions', auth, async (req, res) => {
  try {
    const artPiece = await ArtPiece.findById(req.params.id)
      .populate('versionHistory.createdBy', 'username');

    if (!artPiece) {
      return res.status(404).json({ message: 'Art piece not found' });
    }

    if (!artPiece.hasAccess(req.user.userId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      versions: artPiece.versionHistory.sort((a, b) => b.version - a.version)
    });
  } catch (error) {
    console.error('Get versions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 