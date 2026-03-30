import Leaderboard from "../model/Leaderboard.js";

export const getLeaderboardByQuiz = async (req, res, next) => {
  try {
    const { quiz_id } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const leaderboard = await Leaderboard.find({ quiz_id })
      .populate("user_id", "name profile_pic total_points")
      .populate("quiz_id", "quiz_title")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ score: -1 });

    const total = await Leaderboard.countDocuments({ quiz_id });

    // Add rank
    const leaderboardWithRank = leaderboard.map((entry, index) => ({
      ...entry.toObject(),
      rank: (page - 1) * limit + index + 1,
    }));

    res.status(200).json({
      leaderboard: leaderboardWithRank,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getGlobalLeaderboard = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const leaderboard = await Leaderboard.find()
      .populate("user_id", "name profile_pic total_points")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ score: -1 });

    const total = await Leaderboard.countDocuments();

    // Add rank
    const leaderboardWithRank = leaderboard.map((entry, index) => ({
      ...entry.toObject(),
      rank: (page - 1) * limit + index + 1,
    }));

    res.status(200).json({
      leaderboard: leaderboardWithRank,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTopStudents = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topStudents = await Leaderboard.find()
      .populate("user_id", "name profile_pic total_points")
      .sort({ score: -1 })
      .limit(parseInt(limit));

    const studentsWithRank = topStudents.map((entry, index) => ({
      ...entry.toObject(),
      rank: index + 1,
    }));

    res.status(200).json({
      topStudents: studentsWithRank,
    });
  } catch (error) {
    next(error);
  }
};
