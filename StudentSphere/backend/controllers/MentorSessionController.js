import MentorSession from "../model/MentorSession.js";
import Mentor from "../model/Mentor.js";
import User from "../model/User.js";
import SessionRecord from "../model/SessionRecord.js";
import PaymentRecord from "../model/PaymentRecord.js";
import { createSessionReviewNotification } from "../utils/notificationService.js";

// Get mentor availability for a specific month
export const getMentorAvailability = async (req, res) => {
  try {
    const { mentorId, year, month } = req.query;

    if (!mentorId || !year || !month) {
      return res.status(400).json({
        success: false,
        message: "Mentor ID, year, and month are required",
      });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    // Get all booked sessions for the mentor in this month
    const bookedSessions = await MentorSession.find({
      mentor_id: mentorId,
      session_date: {
        $gte: startDate,
        $lte: endDate,
      },
      session_status: { $ne: "Cancelled" },
    });

    // Group by date
    const bookedDates = {};
    bookedSessions.forEach((session) => {
      const date = new Date(session.session_date);
      const dateKey = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
      if (!bookedDates[dateKey]) {
        bookedDates[dateKey] = [];
      }
      bookedDates[dateKey].push({
        time: session.start_time,
        endTime: session.end_time,
        status: "booked",
      });
    });

    return res.status(200).json({
      success: true,
      data: {
        mentorId,
        year,
        month,
        bookedDates,
        timeSlots: [
          "09:00 AM",
          "10:00 AM",
          "11:30 AM",
          "01:00 PM",
          "02:00 PM",
          "03:30 PM",
          "04:30 PM",
          "05:00 PM",
        ],
      },
    });
  } catch (error) {
    console.error("Error fetching mentor availability:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch availability",
      error: error.message,
    });
  }
};

// Get recent booked sessions for a mentor (public profile view)
export const getPublicMentorBookedSessions = async (req, res) => {
  try {
    const { mentorId } = req.params;
    const { limit = 6 } = req.query;

    if (!mentorId) {
      return res.status(400).json({
        success: false,
        message: "Mentor ID is required",
      });
    }

    const sessions = await MentorSession.find({
      mentor_id: mentorId,
      session_status: { $ne: "Cancelled" },
    })
      .select("session_date start_time end_time session_status communication_tool")
      .sort({ session_date: 1, start_time: 1 })
      .limit(Math.min(Number(limit) || 6, 20));

    return res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    console.error("Error fetching public mentor booked sessions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch mentor booked sessions",
      error: error.message,
    });
  }
};

// Book a mentor session
export const bookMentorSession = async (req, res) => {
  try {
    const { mentorId, sessionDate, startTime, endTime, sessionGoal, topicsDescription, communicationTool, sessionFee, attachmentUrl } = req.body;
    const studentId = req.user?.id || req.body.studentId;

    if (!mentorId || !sessionDate || !startTime || !endTime || !sessionGoal || !topicsDescription || !communicationTool) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // Check if time slot is already booked
    const existingSession = await MentorSession.findOne({
      mentor_id: mentorId,
      session_date: new Date(sessionDate),
      start_time: startTime,
      session_status: { $ne: "Cancelled" },
    });

    if (existingSession) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked",
      });
    }

    const mentorProfile = await User.findById(mentorId).select("hourly_rate session_pricing");
    const mentorSessionFee = Number(
      mentorProfile?.session_pricing?.standard_session_1h ??
      mentorProfile?.hourly_rate ??
      sessionFee ??
      50,
    );

    // Create new session
    const newSession = new MentorSession({
      mentor_id: mentorId,
      student_id: studentId,
      session_date: new Date(sessionDate),
      start_time: startTime,
      end_time: endTime,
      duration_minutes: 60,
      session_goal: sessionGoal,
      topics_description: topicsDescription,
      communication_tool: communicationTool,
      attachment_url: attachmentUrl || null,
      session_fee: mentorSessionFee,
      payment_status: "Pending",
      session_status: "Scheduled",
    });

    await newSession.save();

    const sessionRecord = await SessionRecord.create({
      mentor_session_id: newSession._id,
      mentor_id: mentorId,
      student_id: studentId,
      session_date: new Date(sessionDate),
      start_time: startTime,
      end_time: endTime,
      duration_minutes: 60,
      session_goal: sessionGoal,
      topics_description: topicsDescription,
      communication_tool: communicationTool,
      session_fee: mentorSessionFee,
      session_status: "Scheduled",
      payment_status: "Pending",
    });

    const paymentRecord = await PaymentRecord.create({
      session_record_id: sessionRecord._id,
      mentor_session_id: newSession._id,
      mentor_id: mentorId,
      student_id: studentId,
      amount: mentorSessionFee,
      currency: "INR",
      payment_method: "Pending",
      payment_status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Session booked successfully",
      data: newSession,
      records: {
        sessionRecordId: sessionRecord._id,
        paymentRecordId: paymentRecord._id,
      },
    });
  } catch (error) {
    console.error("Error booking session:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to book session",
      error: error.message,
    });
  }
};

// Get session details
export const getSessionDetails = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await MentorSession.findById(sessionId).populate("mentor_id", "name professional_title current_organization profile_pic").populate("student_id", "name email");

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error("Error fetching session details:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch session details",
      error: error.message,
    });
  }
};

// Get all sessions for a student
export const getStudentSessions = async (req, res) => {
  try {
    const studentId = req.user?.id;
    const { page = 1, limit = 10 } = req.query;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student ID not found",
      });
    }

    const skip = (page - 1) * limit;

    const sessions = await MentorSession.find({ student_id: studentId })
      .populate("mentor_id", "name professional_title current_organization profile_pic rating")
      .sort({ session_date: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await MentorSession.countDocuments({ student_id: studentId });

    return res.status(200).json({
      success: true,
      data: sessions,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: Number(page),
        limit: Number(limit),
      },
    });
  } catch (error) {
    console.error("Error fetching student sessions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sessions",
      error: error.message,
    });
  }
};

// Get all sessions for a mentor
export const getMentorSessions = async (req, res) => {
  try {
    const mentorId = req.user?.id;
    const { page = 1, limit = 10, status = "all" } = req.query;

    if (!mentorId) {
      return res.status(401).json({
        success: false,
        message: "Mentor ID not found",
      });
    }

    const skip = (page - 1) * limit;
    const filter = { mentor_id: mentorId };

    if (status !== "all") {
      filter.session_status = status;
    }

    const sessions = await MentorSession.find(filter)
      .populate("student_id", "name email phone_no profile_pic")
      .sort({ session_date: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await MentorSession.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: sessions,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: Number(page),
        limit: Number(limit),
      },
    });
  } catch (error) {
    console.error("Error fetching mentor sessions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sessions",
      error: error.message,
    });
  }
};

// Cancel a session
export const cancelSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await MentorSession.findByIdAndUpdate(sessionId, { session_status: "Cancelled" }, { new: true });
    await SessionRecord.findOneAndUpdate(
      { mentor_session_id: sessionId },
      { session_status: "Cancelled", payment_status: "Cancelled" }
    );
    await PaymentRecord.findOneAndUpdate({ mentor_session_id: sessionId }, { payment_status: "Cancelled" });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Session cancelled successfully",
      data: session,
    });
  } catch (error) {
    console.error("Error cancelling session:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel session",
      error: error.message,
    });
  }
};

// Update session status
export const updateSessionStatus = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { status } = req.body;

    if (!["Scheduled", "In Progress", "Completed", "Cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session status",
      });
    }

    const existingSession = await MentorSession.findById(sessionId);
    const session = await MentorSession.findByIdAndUpdate(sessionId, { session_status: status }, { new: true });
    await SessionRecord.findOneAndUpdate({ mentor_session_id: sessionId }, { session_status: status });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    if (status === "Completed" && existingSession?.session_status !== "Completed") {
      const mentor = await User.findById(session.mentor_id).select("name");
      await createSessionReviewNotification({
        sessionId: session._id,
        mentorName: mentor?.name,
        studentId: session.student_id,
        mentorId: session.mentor_id,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Session status updated successfully",
      data: session,
    });
  } catch (error) {
    console.error("Error updating session:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update session",
      error: error.message,
    });
  }
};

// Get count of successful mentor sessions for a student
export const getSuccessfulSessionCount = async (req, res) => {
  try {
    const studentId = req.user?.id;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student ID not found",
      });
    }

    const count = await MentorSession.countDocuments({
      student_id: studentId,
      payment_status: "Completed",
    });

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    console.error("Error fetching successful session count:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch session count",
      error: error.message,
    });
  }
};
