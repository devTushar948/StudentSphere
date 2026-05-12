import QuizAttempt from "../model/QuizAttempt.js";
import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";
import User from "../model/User.js";
import Leaderboard from "../model/Leaderboard.js";

export const attemptQuiz = async (req, res, next) => {
  try {
    const { quiz_id, answers, time_taken } = req.body;
    const user_id = req.user.id;

    const quiz = await Quiz.findById(quiz_id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    // Calculate score
    let score = 0;
    let correctAnswers = 0;
    const answersArray = Object.entries(answers);

    for (const [questionId, selectedAnswer] of answersArray) {
      const question = await Question.findById(questionId);
      if (question && question.correct_answer === selectedAnswer) {
        correctAnswers++;
        score += 100 / answersArray.length;
      }
    }

    score = Math.round(score);
    const is_passed = score >= quiz.passing_score;

    // Get attempt number
    const previousAttempts = await QuizAttempt.countDocuments({ quiz_id, user_id });
    const attempt_number = previousAttempts + 1;

    const quizAttempt = new QuizAttempt({
      quiz_id,
      user_id,
      score,
      answers,
      time_taken,
      is_passed,
      attempt_number,
    });

    await quizAttempt.save();

    // Update leaderboard with cumulative scoring
    // Get all previous leaderboard entries for this user to calculate cumulative score
    const allUserLeaderboardEntries = await Leaderboard.find({ user_id });
    const sumOfPreviousScores = allUserLeaderboardEntries.reduce((sum, entry) => sum + (entry.score || 0), 0);
    
    // Calculate new score: (sum of previous scores + new raw score) × 50
    const newCumulativeScore = (sumOfPreviousScores + score * 50 / 50) * 50 / 50;
    const cumulativeScoreWithMultiplier = (sumOfPreviousScores / 50 + score) * 50;
    
    let leaderboardEntry = await Leaderboard.findOne({ quiz_id, user_id });

    if (!leaderboardEntry) {
      leaderboardEntry = new Leaderboard({
        quiz_id,
        user_id,
        score: score * 50,
        badge: score >= 80 ? "Gold" : score >= 60 ? "Silver" : "Bronze",
      });
    } else if (score * 50 > leaderboardEntry.score) {
      leaderboardEntry.score = score * 50;
      leaderboardEntry.badge = score >= 80 ? "Gold" : score >= 60 ? "Silver" : "Bronze";
      leaderboardEntry.attempt_date = new Date();
    }

    await leaderboardEntry.save();

    // Update student's total points
    if (is_passed) {
      const user = await User.findById(user_id);
      if (user) {
        user.total_points += 10;
        await user.save();
      }
    }

    res.status(201).json({
      message: "Quiz attempt recorded successfully",
      quizAttempt: {
        ...quizAttempt.toObject(),
        is_passed,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizAttempts = async (req, res, next) => {
  try {
    const { quiz_id, user_id } = req.query;
    const filter = {};

    if (quiz_id) filter.quiz_id = quiz_id;
    if (user_id) filter.user_id = user_id;

    const attempts = await QuizAttempt.find(filter)
      .populate("user_id", "name email")
      .populate("quiz_id", "quiz_title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      attempts,
      total: attempts.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizAttemptById = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.id)
      .populate("user_id", "name email")
      .populate("quiz_id", "quiz_title");

    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" });
    }

    res.status(200).json({ attempt });
  } catch (error) {
    next(error);
  }
};

export const getUserQuizAttempts = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { quiz_id } = req.query;

    const filter = { user_id };
    if (quiz_id) filter.quiz_id = quiz_id;

    const attempts = await QuizAttempt.find(filter)
      .populate("quiz_id", "quiz_title category")
      .sort({ attempt_number: -1 });

    res.status(200).json({
      attempts,
      total: attempts.length,
    });
  } catch (error) {
    next(error);
  }
};
