import Idea from "../model/Idea.js";
import IdeaComment from "../model/IdeaComment.js";
import IdeaCategory from "../model/IdeaCategory.js";
import mongoose from "mongoose";
import User from "../model/User.js";
import { createIdeaNotifications } from "../utils/notificationService.js";

export const createIdea = async (req, res, next) => {
  try {
    const { title, category, description, tags, hero_image, attachments } = req.body;
    const author_id = req.user.id;

    const media = req.files?.map((file) => file.filename) || [];

    let categoryId = category;
    const isHex24 = /^[0-9a-fA-F]{24}$/.test(category);
    if (!isHex24) {
      // Escape regex special characters
      const escapeRegex = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // It's a new category name, find or create it
      let newCategory = await IdeaCategory.findOne({ name: { $regex: new RegExp(`^${escapeRegex(category)}$`, 'i') } });
      if (!newCategory) {
        newCategory = new IdeaCategory({ name: category });
        await newCategory.save();
      }
      categoryId = newCategory._id;
    }

    const idea = new Idea({
      title,
      category: categoryId,
      description,
      author_id,
      hero_image: hero_image || null,
      media,
      status: "Published",
      attachments: Array.isArray(attachments)
        ? attachments
        : attachments
          ? String(attachments).split(",").map((item) => item.trim()).filter(Boolean)
          : [],
      tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
    });

    await idea.save();
    await idea.populate("category", "name");
    await idea.populate("author_id", "name profile_pic designation bio college field_of_study");

    const author = await User.findById(author_id).select("name");
    await createIdeaNotifications({
      idea,
      authorName: author?.name || "A student",
      authorId: author_id,
    });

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
    const { page = 1, limit = 10, category, status = "Published", search, userId } = req.query;

    const filter = {};
    if (status && status !== "all" && status !== "All Status") {
      filter.status = status;
    }
    if (category) filter.category = category;
    if (userId) filter.author_id = userId;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $elemMatch: { $regex: search, $options: "i" } } },
      ];
    }

    const ideas = await Idea.find(filter)
      .populate("category", "name icon description")
      .populate("author_id", "name profile_pic designation bio college field_of_study")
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
      .populate("category", "name icon description")
      .populate({
        path: "author_id",
        select: "name email profile_pic bio designation college field_of_study followers",
        populate: {
          path: "followers",
          select: "name role profile_pic professional_title current_organization",
        },
      });

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    idea.views_count = (idea.views_count || 0) + 1;
    await idea.save();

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

    if (idea.author_id.toString() !== req.user.id && req.user.userType !== "admin") {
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
        hero_image: req.body.hero_image !== undefined ? req.body.hero_image : idea.hero_image,
        attachments: req.body.attachments !== undefined
          ? (Array.isArray(req.body.attachments)
            ? req.body.attachments
            : String(req.body.attachments).split(",").map((item) => item.trim()).filter(Boolean))
          : idea.attachments,
        tags: tags ? tags.split(",").map((tag) => tag.trim()) : idea.tags,
      },
      { new: true, runValidators: true }
    )
      .populate("category", "name icon description")
      .populate("author_id", "name profile_pic designation bio college field_of_study");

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

export const getIdeaComments = async (req, res, next) => {
  try {
    const comments = await IdeaComment.find({ idea_id: req.params.id })
      .populate("author_id", "name profile_pic bio designation college field_of_study")
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (error) {
    next(error);
  }
};

export const createIdeaComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const ideaId = req.params.id;
    const authorId = req.user?.id;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const idea = await Idea.findById(ideaId);
    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    const comment = new IdeaComment({
      idea_id: ideaId,
      author_id: authorId,
      text: text.trim(),
    });

    await comment.save();
    idea.comments_count = (idea.comments_count || 0) + 1;
    await idea.save();

    await comment.populate("author_id", "name profile_pic bio designation college field_of_study");

    res.status(201).json({ message: "Comment posted successfully", comment });
  } catch (error) {
    next(error);
  }
};
