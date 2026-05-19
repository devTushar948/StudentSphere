import mongoose from "mongoose";
import Conversation from "../model/Conversation.js";
import Message from "../model/Message.js";
import User from "../model/User.js";

function formatProfilePath(user) {
  if (!user) {
    return "/home";
  }
  return user.role === "mentor" ? `/mentor/${user._id}` : `/profile/${user._id}`;
}

async function ensureMutualFollow(userId, otherUserId) {
  const [me, other] = await Promise.all([
    User.findById(userId).select("following"),
    User.findById(otherUserId).select("following"),
  ]);

  if (!me || !other) {
    return false;
  }

  const meFollowing = me.following?.map((id) => id.toString()) || [];
  const otherFollowing = other.following?.map((id) => id.toString()) || [];

  return meFollowing.includes(otherUserId.toString()) && otherFollowing.includes(userId.toString());
}

export const getConversations = async (req, res) => {
  try {
    const userId = req.user?.id;
    const search = (req.query.search || "").toString().trim();

    const conversations = await Conversation.find({ participants: userId })
      .sort({ last_message_at: -1 })
      .limit(100)
      .populate("participants", "name role profile_pic primary_expertise college");

    const mapped = conversations
      .map((conversation) => {
        const otherUser = (conversation.participants || []).find((participant) => participant._id.toString() !== userId);
        if (!otherUser) {
          return null;
        }

        return {
          id: conversation._id,
          userId: otherUser._id,
          name: otherUser.name,
          role: otherUser.role === "mentor" ? (otherUser.primary_expertise || "Mentor") : (otherUser.college || "Student"),
          avatar: otherUser.profile_pic
            ? `/uploads/profilePics/${otherUser.profile_pic}`
            : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
          status: "Available",
          lastMessage: conversation.last_message || "Start your conversation",
          time: conversation.last_message_at,
          profilePath: formatProfilePath(otherUser),
        };
      })
      .filter(Boolean)
      .filter((item) => !search || item.name.toLowerCase().includes(search.toLowerCase()));

    return res.status(200).json({ success: true, data: mapped });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch conversations", error: error.message });
  }
};

export const getMessagesForConversation = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { conversationId } = req.params;

    if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({ success: false, message: "Invalid conversation id" });
    }

    const conversation = await Conversation.findOne({ _id: conversationId, participants: userId }).populate(
      "participants",
      "name role profile_pic primary_expertise college",
    );

    if (!conversation) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }

    const otherUser = (conversation.participants || []).find((participant) => participant._id.toString() !== userId);

    const messages = await Message.find({ conversation_id: conversationId }).sort({ createdAt: 1 }).limit(500);

    await Message.updateMany(
      { conversation_id: conversationId, receiver_id: userId, is_read: false },
      { $set: { is_read: true } },
    );

    return res.status(200).json({
      success: true,
      data: {
        conversation: {
          id: conversation._id,
          userId: otherUser?._id,
          name: otherUser?.name || "Unknown user",
          role: otherUser?.role === "mentor" ? (otherUser?.primary_expertise || "Mentor") : (otherUser?.college || "Student"),
          avatar: otherUser?.profile_pic
            ? `/uploads/profilePics/${otherUser.profile_pic}`
            : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
          profilePath: formatProfilePath(otherUser),
        },
        messages: messages.map((message) => ({
          id: message._id,
          sender: message.sender_id.toString() === userId ? "me" : "them",
          text: message.text,
          time: message.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching conversation messages:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch messages", error: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user?.id;
    const { recipientId, text } = req.body;

    if (!recipientId || !text || !text.trim() || !mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({ success: false, message: "Recipient and message text are required" });
    }

    if (senderId === recipientId) {
      return res.status(400).json({ success: false, message: "Cannot message yourself" });
    }

    const canMessage = await ensureMutualFollow(senderId, recipientId);
    if (!canMessage) {
      return res.status(403).json({ success: false, message: "You can message only mutual followers" });
    }

    let conversation = await Conversation.findOne({ participants: { $all: [senderId, recipientId] } });
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, recipientId],
        last_message: text.trim(),
        last_message_at: new Date(),
        last_message_sender_id: senderId,
      });
    }

    const message = await Message.create({
      conversation_id: conversation._id,
      sender_id: senderId,
      receiver_id: recipientId,
      text: text.trim(),
    });

    conversation.last_message = text.trim();
    conversation.last_message_at = new Date();
    conversation.last_message_sender_id = senderId;
    await conversation.save();

    return res.status(201).json({
      success: true,
      message: "Message sent",
      data: {
        conversationId: conversation._id,
        message: {
          id: message._id,
          sender: "me",
          text: message.text,
          time: message.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Error sending message:", error);
    return res.status(500).json({ success: false, message: "Failed to send message", error: error.message });
  }
};