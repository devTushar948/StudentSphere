import Question from "../model/Question.js";
import Quiz from "../model/Quiz.js";

export const createQuestion = async (req, res, next) => {
  try {
    const { quiz_id, question_text, options, correct_answer, explanation, difficulty } = req.body;

    const quiz = await Quiz.findById(quiz_id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const question = new Question({
      quiz_id,
      question_text,
      options,
      correct_answer,
      explanation,
      difficulty,
    });

    await question.save();

    // Update question count in quiz
    quiz.total_questions = (quiz.total_questions || 0) + 1;
    await quiz.save();

    res.status(201).json({
      message: "Question created successfully",
      question,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuestionsByQuiz = async (req, res, next) => {
  try {
    const questions = await Question.find({ quiz_id: req.params.quiz_id }).sort({
      createdAt: 1,
    });

    res.status(200).json({
      questions,
      total: questions.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.status(200).json({ question });
  } catch (error) {
    next(error);
  }
};

export const updateQuestion = async (req, res, next) => {
  try {
    const { question_text, options, correct_answer, explanation, difficulty } = req.body;

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      {
        question_text,
        options,
        correct_answer,
        explanation,
        difficulty,
      },
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.status(200).json({
      message: "Question updated successfully",
      question,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    // Update question count in quiz
    const quiz = await Quiz.findById(question.quiz_id);
    if (quiz && quiz.total_questions > 0) {
      quiz.total_questions -= 1;
      await quiz.save();
    }

    res.status(200).json({ message: "Question deleted successfully" });
  } catch (error) {
    next(error);
  }
};
