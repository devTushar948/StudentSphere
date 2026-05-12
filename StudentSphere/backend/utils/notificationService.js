import Notification from "../model/Notification.js";
import User from "../model/User.js";

export const createIdeaNotifications = async ({ idea, authorName, authorId }) => {
  const recipients = await User.find({ role: { $in: ["student", "mentor", "admin"] } }).select("_id role");

  if (!recipients.length) {
    return 0;
  }

  const notifications = recipients.map((recipient) => ({
    recipient_id: recipient._id,
    recipient_role: recipient.role,
    title: "New idea posted",
    message: `New idea posted by ${authorName}: ${idea.title}`,
    type: "idea",
    link: `/ideas-hub/${idea._id}`,
    payload: {
      ideaId: idea._id.toString(),
      ideaTitle: idea.title,
      authorName,
    },
    created_by: authorId,
  }));

  const inserted = await Notification.insertMany(notifications);
  return inserted.length;
};

export const createSessionReviewNotification = async ({ sessionId, mentorName, studentId, mentorId }) => {
  if (!studentId) {
    return null;
  }

  const existingNotification = await Notification.findOne({
    recipient_id: studentId,
    recipient_role: "student",
    type: "session",
    "payload.sessionId": sessionId,
    "payload.action": "review_request",
  });

  if (existingNotification) {
    return existingNotification;
  }

  return Notification.create({
    recipient_id: studentId,
    recipient_role: "student",
    title: "Add a session review",
    message: `Your session with ${mentorName || "your mentor"} has ended. Please share your feedback and add a review.`,
    type: "session",
    link: mentorId ? `/mentor/${mentorId}` : "/mentor",
    payload: {
      sessionId: sessionId ? sessionId.toString() : null,
      mentorId: mentorId ? mentorId.toString() : null,
      action: "review_request",
    },
  });
};

export const createFollowRequestNotification = async ({ recipientId, recipientRole, requesterId, requesterName, requestId }) => {
  return Notification.create({
    recipient_id: recipientId,
    recipient_role: recipientRole,
    title: "New follow request",
    message: `${requesterName || "Someone"} sent you a follow request.`,
    type: "system",
    link: "/notifications",
    payload: {
      action: "follow_request",
      requesterId: requesterId ? requesterId.toString() : null,
      requesterName: requesterName || "",
      requestId: requestId ? requestId.toString() : null,
      status: "pending",
    },
    created_by: requesterId || null,
  });
};

export const createFollowAcceptedNotification = async ({ recipientId, recipientRole, acceptedById, acceptedByName }) => {
  return Notification.create({
    recipient_id: recipientId,
    recipient_role: recipientRole,
    title: "Follow request accepted",
    message: `${acceptedByName || "A user"} accepted your follow request. You can now message each other.`,
    type: "system",
    link: "/messages",
    payload: {
      action: "follow_request_accepted",
      acceptedById: acceptedById ? acceptedById.toString() : null,
    },
    created_by: acceptedById || null,
  });
};