import Idea from "../model/Idea.js";

export const createIdea = async (req, res, next) => {
  try {
    const { title, category, description, tags } = req.body;
    const author_id = req.user.id;

    const media = req.files?.map((file) => file.filename) || [];

    const idea = new Idea({
      title,
      category,
      description,
      author_id,
      media,
      tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
    });

    await idea.save();
    await idea.populate("category", "name");
    await idea.populate("author_id", "name profile_pic");

    res.status(201).json({
      message: "Idea created successfully",
      idea,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllIdeas = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, status = "Published", search } = req.query;

    const filter = { status };
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const ideas = await Idea.find(filter)
      .populate("category", "name")
      .populate("author_id", "name profile_pic")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Idea.countDocuments(filter);

    res.status(200).json({
      ideas,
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

export const getIdeaById = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id)
      .populate("category", "name")
      .populate("author_id", "name email profile_pic bio");

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    // Increment view count or similar logic can go here

    res.status(200).json({ idea });
  } catch (error) {
    next(error);
  }
};

export const updateIdea = async (req, res, next) => {
  try {
    const { title, category, description, status, tags } = req.body;
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.author_id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const media = req.files?.map((file) => file.filename) || idea.media;

    const updatedIdea = await Idea.findByIdAndUpdate(
      req.params.id,
      {
        title,
        category,
        description,
        status,
        media,
        tags: tags ? tags.split(",").map((tag) => tag.trim()) : idea.tags,
      },
      { new: true, runValidators: true }
    )
      .populate("category", "name")
      .populate("author_id", "name profile_pic");

    res.status(200).json({
      message: "Idea updated successfully",
      idea: updatedIdea,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.author_id.toString() !== req.user.id && req.user.userType !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await Idea.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Idea deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const likeIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    res.status(200).json({
      message: "Idea liked successfully",
      idea,
    });
  } catch (error) {
    next(error);
  }
};

export const publishIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.author_id.toString() !== req.user.id && req.user.userType !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    idea.status = "Published";
    await idea.save();

    res.status(200).json({
      message: "Idea published successfully",
      idea,
    });
  } catch (error) {
    next(error);
  }
};
