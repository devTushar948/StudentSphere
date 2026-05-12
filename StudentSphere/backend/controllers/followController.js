import mongoose from "mongoose";
import FollowRequest from "../model/FollowRequest.js";
import Notification from "../model/Notification.js";
import User from "../model/User.js";
import {
  createFollowAcceptedNotification,
  createFollowRequestNotification,
} from "../utils/notificationService.js";

function hasMutualFollow(me, other) {
  const meFollowing = Array.isArray(me?.following) ? me.following.map((id) => id.toString()) : [];
  const otherFollowing = Array.isArray(other?.following) ? other.following.map((id) => id.toString()) : [];

  return meFollowing.includes(other?._id?.toString()) && otherFollowing.includes(me?._id?.toString());
}

export const sendFollowRequest = async (req, res) => {
  try {
    const requesterId = req.user?.id;
    const { targetUserId } = req.body;

    if (!requesterId || !targetUserId || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ success: false, message: "Valid target user is required" });
    }

    if (requesterId === targetUserId) {
      return res.status(400).json({ success: false, message: "You cannot follow yourself" });
    }

    const [requester, recipient] = await Promise.all([
      User.findById(requesterId).select("name role following"),
      User.findById(targetUserId).select("name role following"),
    ]);

    if (!requester || !recipient) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const alreadyFollowing = requester.following?.some((id) => id.toString() === targetUserId);
    if (alreadyFollowing) {
      return res.status(200).json({ success: true, message: "Already following", status: "following" });
    }

    const existingPending = await FollowRequest.findOne({
      requester_id: requesterId,
      recipient_id: targetUserId,
      status: "pending",
    });

    if (existingPending) {
      return res.status(200).json({ success: true, message: "Follow request already sent", status: "requested_sent" });
    }

    const reversePending = await FollowRequest.findOne({
      requester_id: targetUserId,
      recipient_id: requesterId,
      status: "pending",
    });

    if (reversePending) {
      reversePending.status = "accepted";
      await reversePending.save();

      await Promise.all([
        User.findByIdAndUpdate(requesterId, { $addToSet: { following: targetUserId, followers: targetUserId } }),
        User.findByIdAndUpdate(targetUserId, { $addToSet: { following: requesterId, followers: requesterId } }),
        createFollowAcceptedNotification({
          recipientId: targetUserId,
          recipientRole: recipient.role,
          acceptedById: requesterId,
          acceptedByName: requester.name,
        }),
      ]);

      await Notification.updateMany(
        {
          recipient_id: requesterId,
          "payload.action": "follow_request",
          "payload.requesterId": targetUserId,
          "payload.status": "pending",
        },
        {
          $set: {
            "payload.status": "accepted",
            is_read: true,
          },
        },
      );

      return res.status(200).json({ success: true, message: "Follow request accepted automatically", status: "mutual" });
    }

    const followRequest = await FollowRequest.create({
      requester_id: requesterId,
      recipient_id: targetUserId,
      status: "pending",
    });

    await createFollowRequestNotification({
      recipientId: targetUserId,
      recipientRole: recipient.role,
      requesterId,
      requesterName: requester.name,
      requestId: followRequest._id,
    });

    return res.status(201).json({ success: true, message: "Follow request sent", status: "requested_sent" });
  } catch (error) {
    console.error("Error sending follow request:", error);
    return res.status(500).json({ success: false, message: "Failed to send follow request", error: error.message });
  }
};

export const respondFollowRequest = async (req, res) => {
  try {
    const recipientId = req.user?.id;
    const { requestId, action } = req.body;

    if (!recipientId || !requestId || !["accept", "reject"].includes(action)) {
      return res.status(400).json({ success: false, message: "requestId and valid action are required" });
    }

    const followRequest = await FollowRequest.findOne({
      _id: requestId,
      recipient_id: recipientId,
      status: "pending",
    });

    if (!followRequest) {
      return res.status(404).json({ success: false, message: "Follow request not found" });
    }

    if (action === "reject") {
      followRequest.status = "rejected";
      await followRequest.save();

      await Notification.updateMany(
        { recipient_id: recipientId, "payload.requestId": requestId, "payload.action": "follow_request" },
        { $set: { "payload.status": "rejected", is_read: true } },
      );

      return res.status(200).json({ success: true, message: "Follow request rejected", status: "rejected" });
    }

    const [recipient, requester] = await Promise.all([
      User.findById(recipientId).select("name role"),
      User.findById(followRequest.requester_id).select("name role"),
    ]);

    followRequest.status = "accepted";
    await followRequest.save();

    await Promise.all([
      User.findByIdAndUpdate(recipientId, { $addToSet: { followers: followRequest.requester_id, following: followRequest.requester_id } }),
      User.findByIdAndUpdate(followRequest.requester_id, { $addToSet: { followers: recipientId, following: recipientId } }),
      createFollowAcceptedNotification({
        recipientId: followRequest.requester_id,
        recipientRole: requester?.role,
        acceptedById: recipientId,
        acceptedByName: recipient?.name,
      }),
      Notification.updateMany(
        { recipient_id: recipientId, "payload.requestId": requestId, "payload.action": "follow_request" },
        { $set: { "payload.status": "accepted", is_read: true } },
      ),
    ]);

    return res.status(200).json({ success: true, message: "Follow request accepted", status: "mutual" });
  } catch (error) {
    console.error("Error responding to follow request:", error);
    return res.status(500).json({ success: false, message: "Failed to respond to follow request", error: error.message });
  }
};

export const getFollowStatus = async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const { targetUserId } = req.params;

    if (!currentUserId || !targetUserId || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ success: false, message: "Valid target user is required" });
    }

    if (currentUserId === targetUserId) {
      return res.status(200).json({ success: true, status: "self", canMessage: false });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId).select("followers following"),
      User.findById(targetUserId).select("followers following"),
    ]);

    if (!currentUser || !targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const iFollowThem = currentUser.following?.some((id) => id.toString() === targetUserId);
    const theyFollowMe = targetUser.following?.some((id) => id.toString() === currentUserId);

    if (iFollowThem && theyFollowMe) {
      return res.status(200).json({ success: true, status: "mutual", canMessage: true });
    }

    if (iFollowThem) {
      return res.status(200).json({ success: true, status: "following", canMessage: false });
    }

    const sentPending = await FollowRequest.findOne({ requester_id: currentUserId, recipient_id: targetUserId, status: "pending" });
    if (sentPending) {
      return res.status(200).json({ success: true, status: "requested_sent", canMessage: false, requestId: sentPending._id });
    }

    const receivedPending = await FollowRequest.findOne({ requester_id: targetUserId, recipient_id: currentUserId, status: "pending" });
    if (receivedPending) {
      return res.status(200).json({ success: true, status: "requested_received", canMessage: false, requestId: receivedPending._id });
    }

    return res.status(200).json({ success: true, status: "none", canMessage: false });
  } catch (error) {
    console.error("Error fetching follow status:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch follow status", error: error.message });
  }
};

export const getMutualConnections = async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const search = (req.query.search || "").toString().trim();

    const currentUser = await User.findById(currentUserId).select("following");
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const followedIds = currentUser.following || [];

    if (!followedIds.length) {
      return res.status(200).json({ success: true, data: [] });
    }

    const query = {
      _id: { $in: followedIds },
      following: currentUserId,
      status: { $ne: "Suspended" },
    };

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const users = await User.find(query)
      .select("name role profile_pic primary_expertise college")
      .sort({ name: 1 })
      .limit(50);

    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error("Error fetching mutual connections:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch connections", error: error.message });
  }
};