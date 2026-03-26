import Message from "../models/Message.model.js";
import User    from "../models/User.model.js";

// GET /api/messages/conversations — all unique conversations for current user
export const getConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    }).sort({ createdAt: -1 });

    // Build unique conversation list
    const convMap = new Map();
    for (const msg of messages) {
      const otherId = msg.sender.toString() === userId.toString()
        ? msg.receiver.toString()
        : msg.sender.toString();

      if (!convMap.has(otherId)) convMap.set(otherId, msg);
    }

    // Populate other user info
    const conversations = await Promise.all(
      Array.from(convMap.entries()).map(async ([otherId, lastMsg]) => {
        const other   = await User.findById(otherId).select("name avatar role");
        const unread  = await Message.countDocuments({
          sender: otherId, receiver: userId, read: false,
        });
        return { user: other, lastMessage: lastMsg, unread };
      })
    );

    res.json({ success: true, conversations });
  } catch (err) { next(err); }
};

// GET /api/messages/:userId — chat history with a specific user
export const getMessages = async (req, res, next) => {
  try {
    const me    = req.user._id;
    const other = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: me,    receiver: other },
        { sender: other, receiver: me    },
      ],
    }).sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { sender: other, receiver: me, read: false },
      { read: true }
    );

    res.json({ success: true, messages });
  } catch (err) { next(err); }
};

// POST /api/messages/:userId — send a message (REST fallback)
export const sendMessage = async (req, res, next) => {
  try {
    const msg = await Message.create({
      sender:   req.user._id,
      receiver: req.params.userId,
      text:     req.body.text,
    });
    res.status(201).json({ success: true, message: msg });
  } catch (err) { next(err); }
};