import QuizCategory from "../model/QuizCategory.js";

export const createQuizCategory = async (req, res, next) => {
  try {
    const { category_name, description } = req.body;

    const existingCategory = await QuizCategory.findOne({ category_name });
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = new QuizCategory({
      category_name,
      description,
    });

    await category.save();

    res.status(201).json({
      message: "Quiz category created successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllQuizCategories = async (req, res, next) => {
  try {
    const categories = await QuizCategory.find().sort({ createdAt: -1 });

    res.status(200).json({
      categories,
      total: categories.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizCategoryById = async (req, res, next) => {
  try {
    const category = await QuizCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ category });
  } catch (error) {
    next(error);
  }
};

export const updateQuizCategory = async (req, res, next) => {
  try {
    const { category_name, description } = req.body;

    const category = await QuizCategory.findByIdAndUpdate(
      req.params.id,
      { category_name, description },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuizCategory = async (req, res, next) => {
  try {
    const category = await QuizCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    next(error);
  }
};
