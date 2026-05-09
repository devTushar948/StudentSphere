import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import QuizCategory from "../model/QuizCategory.js";
import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";
import { DEFAULT_QUIZ_CATEGORIES, TOPIC_DIFFICULTIES } from "../utils/quizTsvSeedData.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TSV_PATH = path.resolve(__dirname, "..", "..", "temp_questions.tsv");
const CATEGORY_CHUNK_SIZE = 25;
const TOPIC_COUNT = 5;
const QUESTIONS_PER_TOPIC = 5;

function slugify(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseTsv(content) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const columns = line.split("\t");
      const [, question, answer] = columns;

      return {
        question: (question || "").trim(),
        answer: (answer || "").trim(),
      };
    })
    .filter((row) => row.question && row.answer);
}

function normalizeText(value = "") {
  return String(value).replace(/\s+/g, " ").trim();
}

function hashString(value = "") {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function shuffleWithSeed(values, seedSource) {
  const items = [...values];
  let seed = hashString(seedSource) || 1;

  for (let index = items.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const swapIndex = seed % (index + 1);
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  return items;
}

function buildOptions(correctAnswer, categoryAnswers, questionText) {
  const uniquePool = [...new Set(categoryAnswers.map(normalizeText).filter(Boolean))]
    .filter((answer) => answer !== correctAnswer);

  const fallbackPool = [
    "All of the above",
    "None of the above",
    "Not enough information",
    "Depends on the context",
    "Cannot be determined",
    "General principle",
    "Alternative approach",
  ].filter((answer) => answer !== correctAnswer && !uniquePool.includes(answer));

  const seededChoices = shuffleWithSeed([...uniquePool, ...fallbackPool], `${questionText}:${correctAnswer}`)
    .filter((choice) => choice !== correctAnswer);

  const selectedDistractors = seededChoices.slice(0, 3);
  const finalOptions = shuffleWithSeed([correctAnswer, ...selectedDistractors], questionText);

  while (finalOptions.length < 4) {
    finalOptions.push(`Option ${String.fromCharCode(65 + finalOptions.length)}`);
  }

  return finalOptions.slice(0, 4);
}

async function ensureCategories() {
  for (const category of DEFAULT_QUIZ_CATEGORIES) {
    await QuizCategory.updateOne(
      { slug: category.slug },
      { $set: category },
      { upsert: true }
    );
  }
}

async function removeSeededQuizzes(categoryId) {
  const quizzes = await Quiz.find({
    category: categoryId,
    quiz_title: / - Topic \d+ \((Easy|Medium|Hard)\)$/,
  });

  if (quizzes.length === 0) {
    return;
  }

  const quizIds = quizzes.map((quiz) => quiz._id);
  await Question.deleteMany({ quiz_id: { $in: quizIds } });
  await Quiz.deleteMany({ _id: { $in: quizIds } });
}

async function removeNonSeededQuizzes(categoryId, allowedTitles) {
  const otherQuizzes = await Quiz.find({
    category: categoryId,
    quiz_title: { $nin: allowedTitles },
  });

  if (otherQuizzes.length === 0) {
    return;
  }

  const otherIds = otherQuizzes.map((quiz) => quiz._id);
  await Question.deleteMany({ quiz_id: { $in: otherIds } });
  await Quiz.deleteMany({ _id: { $in: otherIds } });
}

async function seedFromTsv() {
  const raw = await fs.readFile(TSV_PATH, "utf8");
  const rows = parseTsv(raw);

  if (rows.length === 0) {
    throw new Error(`No TSV rows found in ${TSV_PATH}`);
  }

  const expectedTotal = DEFAULT_QUIZ_CATEGORIES.length * CATEGORY_CHUNK_SIZE;
  if (rows.length < expectedTotal) {
    console.warn(`TSV contains ${rows.length} rows; expected at least ${expectedTotal}. Seeding what is available.`);
  }

  await ensureCategories();

  for (let categoryIndex = 0; categoryIndex < DEFAULT_QUIZ_CATEGORIES.length; categoryIndex += 1) {
    const categorySeed = DEFAULT_QUIZ_CATEGORIES[categoryIndex];
    const category = await QuizCategory.findOne({ slug: categorySeed.slug });

    if (!category) {
      throw new Error(`Missing category: ${categorySeed.slug}`);
    }

    const categoryRows = rows.slice(categoryIndex * CATEGORY_CHUNK_SIZE, (categoryIndex + 1) * CATEGORY_CHUNK_SIZE);
    if (categoryRows.length === 0) {
      continue;
    }

    await removeSeededQuizzes(category._id);

    const categoryAnswerPool = categoryRows.map((row) => row.answer);
    const allowedTitles = [];

    for (let topicIndex = 0; topicIndex < TOPIC_COUNT; topicIndex += 1) {
      const difficulty = TOPIC_DIFFICULTIES[topicIndex] || "Medium";
      allowedTitles.push(`${category.category_name} - Topic ${topicIndex + 1} (${difficulty})`);
    }

    await removeNonSeededQuizzes(category._id, allowedTitles);

    for (let topicIndex = 0; topicIndex < TOPIC_COUNT; topicIndex += 1) {
      const difficulty = TOPIC_DIFFICULTIES[topicIndex] || "Medium";
      const topicRows = categoryRows.slice(topicIndex * QUESTIONS_PER_TOPIC, (topicIndex + 1) * QUESTIONS_PER_TOPIC);

      if (topicRows.length === 0) {
        continue;
      }

      const quiz = await Quiz.create({
        quiz_title: `${category.category_name} - Topic ${topicIndex + 1} (${difficulty})`,
        category: category._id,
        time_limit: 15,
        difficulty_level: difficulty,
        description: `${category.category_name} - Topic ${topicIndex + 1} quiz (${difficulty} level)`,
        passing_score: 70,
        total_attempts: 0,
        visibility: "Public",
        randomize: true,
        showAnswers: false,
        total_questions: topicRows.length,
        status_or_badge: "Active",
      });

      const questionDocs = topicRows.map((row, questionIndex) => {
        const questionText = normalizeText(row.question);
        const correctAnswer = normalizeText(row.answer);
        const options = buildOptions(correctAnswer, categoryAnswerPool, `${category.slug}:${topicIndex}:${questionIndex}:${questionText}`);

        return {
          quiz_id: quiz._id,
          question_text: questionText,
          options,
          correct_answer: correctAnswer,
          explanation: `Correct answer: ${correctAnswer}`,
          difficulty,
        };
      });

      await Question.insertMany(questionDocs);
    }
  }
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/studentsphere");
    console.log("Connected to MongoDB for TSV import");

    await seedFromTsv();

    console.log("TSV quiz import completed successfully");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("TSV quiz import failed:", error);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore disconnect errors
    }
    process.exit(1);
  }
}

main();