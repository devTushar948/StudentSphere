import QuizCategory from "../model/QuizCategory.js";
import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";

const DEFAULT_QUIZ_CATEGORIES = [
  {
    category_name: "Programming",
    slug: "programming",
    icon: "▹",
    tone: "cat-blue",
    quizzes_label: "1 QUIZ",
    display_order: 1,
    description: "Master Python, Java, C++, and modern web technologies.",
  },
  {
    category_name: "Mathematics",
    slug: "mathematics",
    icon: "Σ",
    tone: "cat-orange",
    quizzes_label: "1 QUIZ",
    display_order: 2,
    description: "From Calculus to Linear Algebra, test your logic and numbers.",
  },
  {
    category_name: "Science",
    slug: "science",
    icon: "⚗",
    tone: "cat-green",
    quizzes_label: "1 QUIZ",
    display_order: 3,
    description: "Physics, Chemistry, and Biology essentials for advanced students.",
  },
  {
    category_name: "Technology",
    slug: "technology",
    icon: "⌘",
    tone: "cat-violet",
    quizzes_label: "1 QUIZ",
    display_order: 4,
    description: "Stay updated with AI, Blockchain, and the latest hardware.",
  },
  {
    category_name: "Current Affairs",
    slug: "current-affairs",
    icon: "◍",
    tone: "cat-red",
    quizzes_label: "1 QUIZ",
    display_order: 5,
    description: "Global news, politics, and socio-economic updates.",
  },
  {
    category_name: "Literature",
    slug: "literature",
    icon: "✦",
    tone: "cat-indigo",
    quizzes_label: "1 QUIZ",
    display_order: 6,
    description: "Classic works, modern novels, and linguistics analysis.",
  },
  {
    category_name: "Economics",
    slug: "economics",
    icon: "⚖",
    tone: "cat-yellow",
    quizzes_label: "1 QUIZ",
    display_order: 7,
    description: "Macro and micro theories, global markets, and fiscal policy.",
  },
  {
    category_name: "History of Art",
    slug: "history-of-art",
    icon: "◌",
    tone: "cat-pink",
    quizzes_label: "1 QUIZ",
    display_order: 8,
    description: "Periods, movements, and key figures that shaped visual culture.",
  },
];

const QUIZ_SEED_DATA = {
  programming: {
    title: "Programming Fundamentals Quiz",
    description: "A balanced 5-question quiz covering core programming ideas with easy, medium, and hard questions.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "Which data structure follows FIFO order?",
        options: ["Queue", "Stack", "Tree", "Graph"],
        correct: "Queue",
        difficulty: "Easy",
        explanation: "Queue follows first in, first out ordering.",
      },
      {
        text: "Which language is primarily executed in the browser?",
        options: ["Python", "JavaScript", "C", "Rust"],
        correct: "JavaScript",
        difficulty: "Easy",
        explanation: "JavaScript is the standard scripting language for browser-side logic.",
      },
      {
        text: "What does Big-O notation describe?",
        options: ["Memory layout", "Algorithm growth rate", "Network speed", "Compiler type"],
        correct: "Algorithm growth rate",
        difficulty: "Medium",
        explanation: "Big-O describes how resource usage scales as input size grows.",
      },
      {
        text: "Which SQL keyword retrieves records from a table?",
        options: ["INSERT", "SELECT", "UPDATE", "DELETE"],
        correct: "SELECT",
        difficulty: "Medium",
        explanation: "SELECT is used to read rows from a database table.",
      },
      {
        text: "Which OOP concept hides internal implementation details?",
        options: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"],
        correct: "Encapsulation",
        difficulty: "Hard",
        explanation: "Encapsulation bundles data and methods while hiding internal state.",
      },
    ],
  },
  mathematics: {
    title: "Mathematics Fundamentals Quiz",
    description: "A 5-question quiz with mixed difficulty across core math concepts.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "What is the value of 7 + 5?",
        options: ["10", "11", "12", "13"],
        correct: "12",
        difficulty: "Easy",
        explanation: "7 + 5 equals 12.",
      },
      {
        text: "What is the derivative of x^2?",
        options: ["x", "2x", "x^2", "2"],
        correct: "2x",
        difficulty: "Easy",
        explanation: "Using the power rule, d/dx of x^2 is 2x.",
      },
      {
        text: "How many degrees are in a right angle?",
        options: ["45", "60", "90", "180"],
        correct: "90",
        difficulty: "Medium",
        explanation: "A right angle is 90 degrees.",
      },
      {
        text: "What is the determinant of a 2x2 matrix [[1,2],[3,4]]?",
        options: ["2", "-2", "-4", "4"],
        correct: "-2",
        difficulty: "Medium",
        explanation: "Determinant = (1×4) - (2×3) = -2.",
      },
      {
        text: "Which theorem gives the relation a^2 + b^2 = c^2?",
        options: ["Bayes theorem", "Pythagorean theorem", "Fundamental theorem", "Mean value theorem"],
        correct: "Pythagorean theorem",
        difficulty: "Hard",
        explanation: "The Pythagorean theorem relates the sides of a right triangle.",
      },
    ],
  },
  science: {
    title: "Science Fundamentals Quiz",
    description: "A 5-question quiz mixing easy, medium, and hard science concepts.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "What planet do we live on?",
        options: ["Mars", "Venus", "Earth", "Jupiter"],
        correct: "Earth",
        difficulty: "Easy",
        explanation: "Earth is the third planet from the Sun and our home planet.",
      },
      {
        text: "What is the chemical symbol for water?",
        options: ["O2", "H2O", "CO2", "NaCl"],
        correct: "H2O",
        difficulty: "Easy",
        explanation: "Water is made of two hydrogen atoms and one oxygen atom.",
      },
      {
        text: "What force keeps objects on the ground?",
        options: ["Magnetism", "Friction", "Gravity", "Pressure"],
        correct: "Gravity",
        difficulty: "Medium",
        explanation: "Gravity attracts objects toward the Earth.",
      },
      {
        text: "What is the basic unit of life?",
        options: ["Atom", "Cell", "Tissue", "Organ"],
        correct: "Cell",
        difficulty: "Medium",
        explanation: "Cells are the smallest structural and functional units of life.",
      },
      {
        text: "Which process converts light energy into chemical energy?",
        options: ["Respiration", "Photosynthesis", "Evaporation", "Fermentation"],
        correct: "Photosynthesis",
        difficulty: "Hard",
        explanation: "Plants use photosynthesis to convert sunlight into stored chemical energy.",
      },
    ],
  },
  technology: {
    title: "Technology Fundamentals Quiz",
    description: "A 5-question quiz on modern technology concepts with mixed difficulty.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "What does CPU stand for?",
        options: ["Central Processing Unit", "Computer Power Unit", "Core Program Utility", "Control Processing Unit"],
        correct: "Central Processing Unit",
        difficulty: "Easy",
        explanation: "CPU is the main processor inside a computer.",
      },
      {
        text: "What does Wi-Fi allow devices to do?",
        options: ["Store data", "Connect wirelessly", "Increase battery", "Print files"],
        correct: "Connect wirelessly",
        difficulty: "Easy",
        explanation: "Wi-Fi provides wireless network connectivity.",
      },
      {
        text: "What is cloud computing?",
        options: ["Local-only storage", "Internet-based computing services", "Offline programming", "Gaming hardware"],
        correct: "Internet-based computing services",
        difficulty: "Medium",
        explanation: "Cloud computing delivers resources over the internet.",
      },
      {
        text: "Which technology secures blockchain records?",
        options: ["Encryption", "Compression", "Deletion", "Rendering"],
        correct: "Encryption",
        difficulty: "Medium",
        explanation: "Encryption helps protect blockchain data from tampering.",
      },
      {
        text: "Which term describes a network of connected physical devices?",
        options: ["API", "IoT", "IDE", "DNS"],
        correct: "IoT",
        difficulty: "Hard",
        explanation: "IoT stands for Internet of Things.",
      },
    ],
  },
  "current-affairs": {
    title: "Current Affairs Quiz",
    description: "A 5-question quiz on current affairs with three difficulty levels represented.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "Which source is most suitable for checking breaking news?",
        options: ["Daily social posts", "Verified news outlets", "Random forums", "Unedited drafts"],
        correct: "Verified news outlets",
        difficulty: "Easy",
        explanation: "Verified outlets are more reliable for breaking news.",
      },
      {
        text: "What does GDP measure?",
        options: ["Population size", "Total economic output", "Election turnout", "Internet usage"],
        correct: "Total economic output",
        difficulty: "Easy",
        explanation: "GDP measures the value of goods and services produced in a country.",
      },
      {
        text: "Which event is most likely to affect inflation?",
        options: ["Weather update", "Supply chain disruption", "Movie release", "Sports tournament"],
        correct: "Supply chain disruption",
        difficulty: "Medium",
        explanation: "Supply disruptions can increase prices and inflation.",
      },
      {
        text: "What is diplomacy mainly used for?",
        options: ["Trade advertising", "Managing international relations", "Weather forecasting", "Sports regulation"],
        correct: "Managing international relations",
        difficulty: "Medium",
        explanation: "Diplomacy helps countries communicate and negotiate.",
      },
      {
        text: "Which topic is most closely linked to geopolitical analysis?",
        options: ["Pet care", "International power balance", "Cooking recipes", "Music genres"],
        correct: "International power balance",
        difficulty: "Hard",
        explanation: "Geopolitical analysis studies power and relations between nations.",
      },
    ],
  },
  literature: {
    title: "Literature Quiz",
    description: "A 5-question quiz covering literary basics, analysis, and language concepts.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "Who wrote 'Hamlet'?",
        options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
        correct: "William Shakespeare",
        difficulty: "Easy",
        explanation: "Hamlet is one of Shakespeare's most famous plays.",
      },
      {
        text: "What is a stanza in poetry?",
        options: ["A type of rhyme", "A group of lines", "A character role", "A narrative twist"],
        correct: "A group of lines",
        difficulty: "Easy",
        explanation: "A stanza is a grouped set of lines in a poem.",
      },
      {
        text: "What does symbolism in literature represent?",
        options: ["Literal spelling", "Ideas through objects or events", "Grammar rules", "Book formatting"],
        correct: "Ideas through objects or events",
        difficulty: "Medium",
        explanation: "Symbolism uses symbols to suggest deeper meaning.",
      },
      {
        text: "Which is a common feature of a sonnet?",
        options: ["Free verse only", "14 lines", "No meter", "Multiple chapters"],
        correct: "14 lines",
        difficulty: "Medium",
        explanation: "A sonnet traditionally has 14 lines.",
      },
      {
        text: "What does literary criticism focus on?",
        options: ["Testing spelling", "Interpreting and evaluating texts", "Printing books", "Counting pages"],
        correct: "Interpreting and evaluating texts",
        difficulty: "Hard",
        explanation: "Literary criticism analyses meaning, structure, and themes.",
      },
    ],
  },
  economics: {
    title: "Economics Quiz",
    description: "A 5-question quiz on core economics concepts with mixed difficulty.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "What does demand describe?",
        options: ["How much sellers want", "How much buyers want", "Government tax", "Bank reserves"],
        correct: "How much buyers want",
        difficulty: "Easy",
        explanation: "Demand represents the quantity buyers are willing to purchase.",
      },
      {
        text: "What is a market?",
        options: ["A legal rule", "A place for exchange", "A tax form", "A currency symbol"],
        correct: "A place for exchange",
        difficulty: "Easy",
        explanation: "Markets bring buyers and sellers together for exchange.",
      },
      {
        text: "What happens when supply increases and demand stays the same?",
        options: ["Price usually rises", "Price usually falls", "No trade occurs", "Currency disappears"],
        correct: "Price usually falls",
        difficulty: "Medium",
        explanation: "Higher supply generally puts downward pressure on price.",
      },
      {
        text: "What does inflation measure?",
        options: ["Population growth", "General price increase", "Job creation", "Export volume"],
        correct: "General price increase",
        difficulty: "Medium",
        explanation: "Inflation is the rise in average prices over time.",
      },
      {
        text: "What is comparative advantage?",
        options: ["Producing everything equally", "Producing at lower opportunity cost", "Importing only luxury goods", "Ignoring trade"],
        correct: "Producing at lower opportunity cost",
        difficulty: "Hard",
        explanation: "Comparative advantage means producing at a lower opportunity cost than others.",
      },
    ],
  },
  "history-of-art": {
    title: "History of Art Quiz",
    description: "A 5-question quiz that covers major art movements, styles, and interpretation.",
    time_limit: 15,
    passing_score: 70,
    difficulty_level: "Medium",
    questions: [
      {
        text: "Which period came before the Renaissance?",
        options: ["Medieval", "Modern", "Postmodern", "Digital"],
        correct: "Medieval",
        difficulty: "Easy",
        explanation: "The Medieval period preceded the Renaissance.",
      },
      {
        text: "What is the purpose of a museum?",
        options: ["Store art and educate visitors", "Sell only food", "Build roads", "Manufacture paint"],
        correct: "Store art and educate visitors",
        difficulty: "Easy",
        explanation: "Museums preserve and present cultural artifacts and art.",
      },
      {
        text: "Which art movement emphasized light and color through visible brush strokes?",
        options: ["Cubism", "Impressionism", "Baroque", "Gothic"],
        correct: "Impressionism",
        difficulty: "Medium",
        explanation: "Impressionism focused on light, color, and quick brushwork.",
      },
      {
        text: "What does 'composition' refer to in visual art?",
        options: ["How parts are arranged", "The paint brand", "The frame material", "The auction price"],
        correct: "How parts are arranged",
        difficulty: "Medium",
        explanation: "Composition is the arrangement of elements in a work of art.",
      },
      {
        text: "Which analysis is most appropriate for interpreting symbolism in art?",
        options: ["Color blindness test", "Iconographic analysis", "Printing review", "Budget analysis"],
        correct: "Iconographic analysis",
        difficulty: "Hard",
        explanation: "Iconographic analysis focuses on symbols and meaning in art.",
      },
    ],
  },
};

function buildSeedQuiz(categoryName, seedData) {
  return {
    quiz_title: seedData.title || `${categoryName} Quiz`,
    description: seedData.description || `A 5-question quiz for ${categoryName}.`,
    time_limit: seedData.time_limit || 15,
    passing_score: seedData.passing_score || 70,
    difficulty_level: seedData.difficulty_level || "Medium",
    total_questions: seedData.questions.length,
    status_or_badge: "Active",
  };
}

function buildQuestionDocuments(quizId, questions) {
  return questions.map((question) => ({
    quiz_id: quizId,
    question_text: question.text,
    options: question.options,
    correct_answer: question.correct,
    difficulty: question.difficulty,
    explanation: question.explanation,
  }));
}

async function removeLegacySeedQuizzes(categoryId) {
  const legacyQuizzes = await Quiz.find({
    category: categoryId,
    quiz_title: / - (Easy|Medium|Hard)$/,
  });

  if (legacyQuizzes.length === 0) {
    return;
  }

  const legacyQuizIds = legacyQuizzes.map((quiz) => quiz._id);
  await Question.deleteMany({ quiz_id: { $in: legacyQuizIds } });
  await Quiz.deleteMany({ _id: { $in: legacyQuizIds } });
}

async function ensureDefaultQuizesAndQuestions() {
  try {
    const categories = await QuizCategory.find();
    console.log(`Found ${categories.length} categories to seed quizzes for`);

    // For each category create 5 topics (quizzes). Each topic has a difficulty
    // assigned from topicDifficulties and contains 5 questions. Each question
    // stores a 4-option array and a correct_answer. This keeps seeding focused
    // and predictable without changing other parts of the codebase.
    const topicDifficulties = ["Easy", "Easy", "Medium", "Medium", "Hard"];

    for (const category of categories) {
      await removeLegacySeedQuizzes(category._id);

      for (let t = 0; t < 5; t++) {
        const difficulty = topicDifficulties[t] || "Medium";
        const quizTitle = `${category.category_name} - Topic ${t + 1} (${difficulty})`;

        const existingQuiz = await Quiz.findOne({
          category: category._id,
          quiz_title: quizTitle,
        });

        if (existingQuiz) {
          continue; // don't duplicate if already seeded
        }

        const quiz = new Quiz({
          quiz_title: quizTitle,
          description: `${category.category_name} - Topic ${t + 1} quiz (${difficulty} level)`,
          time_limit: 15,
          passing_score: 70,
          difficulty_level: difficulty,
          total_questions: 5,
          status_or_badge: "Active",
          category: category._id,
        });

        const savedQuiz = await quiz.save();

        // Build 5 questions for this topic. Options are simple but complete
        // (4 choices) and we pick a deterministic correct answer to be stable
        // across runs.
        const questionDocs = [];
        for (let q = 0; q < 5; q++) {
          const base = `${category.category_name} Topic ${t + 1} Q${q + 1}`;
          const options = [
            `${base} - Option A`,
            `${base} - Option B`,
            `${base} - Option C`,
            `${base} - Option D`,
          ];
          const correct = options[q % options.length];

          questionDocs.push({
            quiz_id: savedQuiz._id,
            question_text: `${base}: Select the best answer`,
            options,
            correct_answer: correct,
            difficulty,
            explanation: `Correct answer: ${correct}`,
          });
        }

        await Question.insertMany(questionDocs);
      }

      // After seeding the five topics for this category, remove any other
      // quizzes that are not part of the generated topic set so the category
      // only contains the five seeded topic quizzes.
      const allowedTitles = []
      for (let t = 0; t < 5; t++) {
        const difficulty = topicDifficulties[t] || 'Medium'
        allowedTitles.push(`${category.category_name} - Topic ${t + 1} (${difficulty})`)
      }

      // Delete quizzes in this category whose titles are NOT in allowedTitles
      const otherQuizzes = await Quiz.find({ category: category._id, quiz_title: { $nin: allowedTitles } })
      if (otherQuizzes.length > 0) {
        const otherIds = otherQuizzes.map((q) => q._id)
        await Question.deleteMany({ quiz_id: { $in: otherIds } })
        await Quiz.deleteMany({ _id: { $in: otherIds } })
        console.log(`Removed ${otherIds.length} non-seed quizzes for category ${category.category_name}`)
      }
    }

    console.log("Quiz seeding completed successfully");
  } catch (error) {
    console.error("Error during quiz seeding:", error.message);
  }
}

function toSlug(input = "") {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function ensureDefaultQuizCategories() {
  for (const category of DEFAULT_QUIZ_CATEGORIES) {
    await QuizCategory.updateOne(
      { slug: category.slug },
      { $set: category },
      { upsert: true }
    );
  }

  // Seed quizzes and questions (independent of category seeding)
  await ensureDefaultQuizesAndQuestions();
}

export const createQuizCategory = async (req, res, next) => {
  try {
    const { category_name, description, slug, icon, tone, quizzes_label, display_order } = req.body;

    const existingCategory = await QuizCategory.findOne({ category_name });
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = new QuizCategory({
      category_name,
      description,
      slug: slug || toSlug(category_name),
      icon,
      tone,
      quizzes_label,
      display_order,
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
    // Do not auto-seed quizzes/questions here. Keep categories stable but
    // avoid generating default topic quizzes automatically — this prevents
    // seeded 'Topic 1..5' data from reappearing after an admin clears quizzes.
    const categories = await QuizCategory.find().sort({ display_order: 1, createdAt: 1 });

    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const quizCount = await Quiz.countDocuments({ category: category._id });

        return {
          ...category.toObject(),
          quiz_count: quizCount,
          quizzes_label: quizCount > 0 ? `${quizCount} QUIZZES` : "No Data",
        };
      })
    );

    res.status(200).json({
      categories: categoriesWithCounts,
      total: categoriesWithCounts.length,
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
    const { category_name, description, slug, icon, tone, quizzes_label, display_order } = req.body;

    const category = await QuizCategory.findByIdAndUpdate(
      req.params.id,
      {
        category_name,
        description,
        slug: slug || (category_name ? toSlug(category_name) : undefined),
        icon,
        tone,
        quizzes_label,
        display_order,
      },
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
