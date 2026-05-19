import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";

export const createQuiz = async (req, res, next) => {
  try {
    const {
      quiz_title,
      category,
      time_limit,
      difficulty_level,
      description,
      passing_score,
      status_or_badge,
      total_attempts,
      visibility,
      randomize,
      showAnswers,
    } = req.body;

    // Validate required fields
    if (!quiz_title || !category || time_limit === undefined || !difficulty_level || passing_score === undefined) {
      return res.status(400).json({
        message: "Missing required fields",
        received: { quiz_title, category, time_limit, difficulty_level, passing_score }
      });
    }

    const quiz = new Quiz({
      quiz_title,
      category,
      time_limit,
      difficulty_level,
      description,
      passing_score,
      total_attempts,
      visibility,
      randomize,
      showAnswers,
      status_or_badge: status_or_badge || "Draft",
    });

    console.log("Creating quiz with data:", JSON.stringify(quiz, null, 2));
    await quiz.save();
    console.log("Quiz saved successfully with ID:", quiz._id);

    res.status(201).json({
      message: "Quiz created successfully",
      quiz,
    });
  } catch (error) {
    console.error("Error creating quiz:", error.message, error);
    next(error);
  }
};

export const getAllQuizzes = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, difficulty_level } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (difficulty_level) filter.difficulty_level = difficulty_level;

    const quizzes = await Quiz.find(filter)
      .populate("category", "category_name")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Quiz.countDocuments(filter);

    res.status(200).json({
      quizzes,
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

export const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate("category", "category_name");

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const questions = await Question.find({ quiz_id: req.params.id });

    res.status(200).json({
      quiz: {
        ...quiz.toObject(),
        questions,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateQuiz = async (req, res, next) => {
  try {
    const {
      quiz_title,
      category,
      time_limit,
      difficulty_level,
      description,
      status_or_badge,
      passing_score,
      total_attempts,
      visibility,
      randomize,
      showAnswers,
    } = req.body;

    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      {
        quiz_title,
        category,
        time_limit,
        difficulty_level,
        description,
        status_or_badge,
        passing_score,
        total_attempts,
        visibility,
        randomize,
        showAnswers,
      },
      { new: true, runValidators: true }
    ).populate("category", "category_name");

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.status(200).json({
      message: "Quiz updated successfully",
      quiz,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    // Delete associated questions
    await Question.deleteMany({ quiz_id: req.params.id });

    res.status(200).json({ message: "Quiz and associated questions deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const publishQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { status_or_badge: "Active" },
      { new: true }
    );

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.status(200).json({
      message: "Quiz published successfully",
      quiz,
    });
  } catch (error) {
    next(error);
  }
};
