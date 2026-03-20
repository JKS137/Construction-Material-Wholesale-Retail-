const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const { protect } = require('../middleware/auth');

// ── POST /api/chat/start ───────────────────────────────────────────────────
router.post(
  '/start',
  protect,
  [
    body('participantId').notEmpty().withMessage('Participant ID is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { participantId } = req.body;

      if (participantId === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot start a chat with yourself',
        });
      }

      // Check if chat already exists between these two users
      let chat = await Chat.findOne({
        participants: { $all: [req.user._id, participantId] },
        isActive: true,
      }).populate('participants', 'name email role');

      if (chat) {
        return res.status(200).json({
          success: true,
          message: 'Existing chat found',
          chat,
        });
      }

      // Create new chat
      chat = await Chat.create({
        participants: [req.user._id, participantId],
        messages: [],
      });

      await chat.populate('participants', 'name email role');

      res.status(201).json({
        success: true,
        message: 'Chat started',
        chat,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/chat ──────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
      isActive: true,
    })
      .populate('participants', 'name email role')
      .sort({ updatedAt: -1 });

    // Attach last message to each chat for preview
    const chatsWithPreview = chats.map((chat) => {
      const chatObj = chat.toObject();
      chatObj.lastMessage =
        chat.messages.length > 0
          ? chat.messages[chat.messages.length - 1]
          : null;
      chatObj.messages = undefined; // Don't send all messages in list
      return chatObj;
    });

    res.status(200).json({ success: true, count: chats.length, chats: chatsWithPreview });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── GET /api/chat/:id/messages ─────────────────────────────────────────────
router.get('/:id/messages', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const chat = await Chat.findById(req.params.id).populate(
      'participants',
      'name email role'
    );

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Verify user is a participant
    const isParticipant = chat.participants.some(
      (p) => p._id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Paginate messages (most recent last)
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const total = chat.messages.length;
    const start = Math.max(0, total - pageNum * limitNum);
    const end = total - (pageNum - 1) * limitNum;
    const messages = chat.messages.slice(start, end);

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      messages,
      participants: chat.participants,
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── POST /api/chat/:id/message ─────────────────────────────────────────────
router.post(
  '/:id/message',
  protect,
  [body('content').trim().notEmpty().withMessage('Message content is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { content } = req.body;

      const chat = await Chat.findById(req.params.id);

      if (!chat) {
        return res.status(404).json({ success: false, message: 'Chat not found' });
      }

      // Verify user is a participant
      const isParticipant = chat.participants.some(
        (p) => p.toString() === req.user._id.toString()
      );
      if (!isParticipant) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }

      if (!chat.isActive) {
        return res.status(400).json({ success: false, message: 'This chat has been closed' });
      }

      const newMessage = {
        sender: req.user._id,
        content,
        timestamp: new Date(),
      };

      chat.messages.push(newMessage);
      await chat.save();

      const savedMessage = chat.messages[chat.messages.length - 1];

      // Emit via Socket.io if available
      if (req.app.get('io')) {
        const io = req.app.get('io');
        chat.participants.forEach((participantId) => {
          if (participantId.toString() !== req.user._id.toString()) {
            io.to(participantId.toString()).emit('new_message', {
              chatId: chat._id,
              message: {
                ...savedMessage.toObject(),
                senderName: req.user.name,
              },
            });
          }
        });
      }

      res.status(201).json({
        success: true,
        message: 'Message sent',
        data: savedMessage,
      });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Chat not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

module.exports = router;
