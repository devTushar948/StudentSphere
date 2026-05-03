import QuizCategory from "../model/QuizCategory.js";
import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";

const DEFAULT_QUIZ_CATEGORIES = [
  {
    category_name: "Programming",
    slug: "programming",
    icon: "▹",
    tone: "cat-blue",
    quizzes_label: "120 QUIZZES",
    display_order: 1,
    description: "Master Python, Java, C++, and modern web technologies.",
  },
  {
    category_name: "Mathematics",
    slug: "mathematics",
    icon: "Σ",
    tone: "cat-orange",
    quizzes_label: "85 QUIZZES",
    display_order: 2,
    description: "From Calculus to Linear Algebra, test your logic and numbers.",
  },
  {
    category_name: "Science",
    slug: "science",
    icon: "⚗",
    tone: "cat-green",
    quizzes_label: "150 QUIZZES",
    display_order: 3,
    description: "Physics, Chemistry, and Biology essentials for advanced students.",
  },
  {
    category_name: "Technology",
    slug: "technology",
    icon: "⌘",
    tone: "cat-violet",
    quizzes_label: "95 QUIZZES",
    display_order: 4,
    description: "Stay updated with AI, Blockchain, and the latest hardware.",
  },
  {
    category_name: "Current Affairs",
    slug: "current-affairs",
    icon: "◍",
    tone: "cat-red",
    quizzes_label: "60 QUIZZES",
    display_order: 5,
    description: "Global news, politics, and socio-economic updates.",
  },
  {
    category_name: "Literature",
    slug: "literature",
    icon: "✦",
    tone: "cat-indigo",
    quizzes_label: "45 QUIZZES",
    display_order: 6,
    description: "Classic works, modern novels, and linguistics analysis.",
  },
  {
    category_name: "Economics",
    slug: "economics",
    icon: "⚖",
    tone: "cat-yellow",
    quizzes_label: "72 QUIZZES",
    display_order: 7,
    description: "Macro and micro theories, global markets, and fiscal policy.",
  },
  {
    category_name: "History of Art",
    slug: "history-of-art",
    icon: "◌",
    tone: "cat-pink",
    quizzes_label: "38 QUIZZES",
    display_order: 8,
    description: "Periods, movements, and key figures that shaped visual culture.",
  },
];

// Quiz Topics and Questions Data Structure
const QUIZ_TOPICS_DATA = {
  programming: [
    {
      title: "Data Structures",
      description: "Master arrays, linked lists, stacks, queues, and trees.",
      icon: "[]",
    },
    {
      title: "Algorithms",
      description: "Sorting, searching, and dynamic programming techniques.",
      icon: "→",
    },
    {
      title: "Object-Oriented Programming",
      description: "Classes, inheritance, polymorphism, and design patterns.",
      icon: "◇",
    },
    {
      title: "Web Development",
      description: "HTML, CSS, JavaScript, and modern web frameworks.",
      icon: "⌘",
    },
    {
      title: "Database Management",
      description: "SQL, NoSQL, and database optimization strategies.",
      icon: "⊙",
    },
  ],
  mathematics: [
    {
      title: "Calculus",
      description: "Limits, derivatives, integrals, and applications.",
      icon: "∫",
    },
    {
      title: "Linear Algebra",
      description: "Vectors, matrices, eigenvalues, and transformations.",
      icon: "A·B",
    },
    {
      title: "Probability & Statistics",
      description: "Distributions, hypothesis testing, and data analysis.",
      icon: "Ω",
    },
    {
      title: "Number Theory",
      description: "Prime numbers, modular arithmetic, and cryptography.",
      icon: "ℕ",
    },
    {
      title: "Geometry",
      description: "Shapes, angles, trigonometry, and coordinate geometry.",
      icon: "△",
    },
  ],
  science: [
    {
      title: "Physics Fundamentals",
      description: "Mechanics, thermodynamics, and wave phenomena.",
      icon: "⚡",
    },
    {
      title: "Chemistry Basics",
      description: "Atoms, molecules, reactions, and periodic table.",
      icon: "⚗",
    },
    {
      title: "Biology Essentials",
      description: "Cell structure, genetics, evolution, and ecosystems.",
      icon: "🧬",
    },
    {
      title: "Organic Chemistry",
      description: "Hydrocarbons, reactions, and synthetic pathways.",
      icon: "◐",
    },
    {
      title: "Environmental Science",
      description: "Ecology, sustainability, and climate change.",
      icon: "◉",
    },
  ],
  technology: [
    {
      title: "Artificial Intelligence",
      description: "Machine learning, neural networks, and deep learning.",
      icon: "⚙",
    },
    {
      title: "Blockchain & Cryptography",
      description: "Consensus mechanisms, smart contracts, and security.",
      icon: "◈",
    },
    {
      title: "Cloud Computing",
      description: "AWS, Azure, infrastructure, and deployment.",
      icon: "☁",
    },
    {
      title: "Internet of Things",
      description: "Sensors, IoT protocols, and connected devices.",
      icon: "◎",
    },
    {
      title: "Cybersecurity",
      description: "Threats, vulnerabilities, encryption, and defense.",
      icon: "🔒",
    },
  ],
  "current-affairs": [
    {
      title: "Global Politics",
      description: "International relations, diplomacy, and governance.",
      icon: "🌍",
    },
    {
      title: "Economic News",
      description: "Markets, trade, inflation, and fiscal policies.",
      icon: "💰",
    },
    {
      title: "Technology Trends",
      description: "Innovation news, startups, and tech companies.",
      icon: "📱",
    },
    {
      title: "Social Issues",
      description: "Human rights, education, health, and environment.",
      icon: "👥",
    },
    {
      title: "Sports & Entertainment",
      description: "Athletic events, awards, and entertainment industry.",
      icon: "🏆",
    },
  ],
  literature: [
    {
      title: "Classic Literature",
      description: "Shakespeare, Austen, Dickens, and classic works.",
      icon: "📖",
    },
    {
      title: "Modern Novels",
      description: "Contemporary fiction and literary movements.",
      icon: "📚",
    },
    {
      title: "Poetry & Verse",
      description: "Sonnets, haikus, rhyme schemes, and poetic forms.",
      icon: "✨",
    },
    {
      title: "Linguistics & Grammar",
      description: "Syntax, semantics, etymology, and language evolution.",
      icon: "Α",
    },
    {
      title: "Literary Analysis",
      description: "Themes, symbolism, character development, and critique.",
      icon: "◈",
    },
  ],
  economics: [
    {
      title: "Microeconomics",
      description: "Supply, demand, elasticity, and consumer behavior.",
      icon: "◷",
    },
    {
      title: "Macroeconomics",
      description: "GDP, inflation, unemployment, and fiscal policy.",
      icon: "◴",
    },
    {
      title: "International Trade",
      description: "Comparative advantage, tariffs, and trade agreements.",
      icon: "🌐",
    },
    {
      title: "Finance & Investment",
      description: "Stocks, bonds, portfolios, and risk management.",
      icon: "💹",
    },
    {
      title: "Development Economics",
      description: "Economic growth, poverty, and emerging markets.",
      icon: "📈",
    },
  ],
  "history-of-art": [
    {
      title: "Renaissance & Medieval Art",
      description: "Art periods from medieval times to Renaissance.",
      icon: "🎨",
    },
    {
      title: "Modern Art Movements",
      description: "Impressionism, Cubism, Surrealism, and abstract art.",
      icon: "🖼",
    },
    {
      title: "Architecture & Design",
      description: "Architectural styles, interior design, and urban planning.",
      icon: "🏛",
    },
    {
      title: "Photography & New Media",
      description: "Photography history, digital art, and contemporary media.",
      icon: "📷",
    },
    {
      title: "Art History & Criticism",
      description: "Famous artists, movements, and critical analysis.",
      icon: "✏",
    },
  ],
};

// Generate question data for a quiz
function generateQuestionsForQuiz(topicName, difficulty) {
  const questions = {
    Easy: [
      { text: `What is the basic concept of ${topicName}?`, options: ["Option A", "Option B", "Option C", "Option D"], correct: "Option A" },
      { text: `Which of the following relates to ${topicName}?`, options: ["Choice 1", "Choice 2", "Choice 3", "Choice 4"], correct: "Choice 2" },
      { text: `Define ${topicName} in simple terms.`, options: ["Definition 1", "Definition 2", "Definition 3", "Definition 4"], correct: "Definition 1" },
      { text: `${topicName} is primarily used for what?`, options: ["Purpose A", "Purpose B", "Purpose C", "Purpose D"], correct: "Purpose B" },
      { text: `Which is an example of ${topicName}?`, options: ["Example A", "Example B", "Example C", "Example D"], correct: "Example C" },
    ],
    Medium: [
      { text: `How does ${topicName} work in practice?`, options: ["Method A", "Method B", "Method C", "Method D"], correct: "Method A" },
      { text: `What is the relationship between ${topicName} and related concepts?`, options: ["Connection A", "Connection B", "Connection C", "Connection D"], correct: "Connection B" },
      { text: `Analyze the application of ${topicName} in real scenarios.`, options: ["Scenario A", "Scenario B", "Scenario C", "Scenario D"], correct: "Scenario A" },
      { text: `How can ${topicName} be optimized?`, options: ["Optimization 1", "Optimization 2", "Optimization 3", "Optimization 4"], correct: "Optimization 2" },
      { text: `What are the limitations of ${topicName}?`, options: ["Limitation A", "Limitation B", "Limitation C", "Limitation D"], correct: "Limitation A" },
    ],
    Hard: [
      { text: `Provide an advanced explanation of ${topicName}.`, options: ["Advanced A", "Advanced B", "Advanced C", "Advanced D"], correct: "Advanced A" },
      { text: `How would you design a solution using ${topicName}?`, options: ["Design A", "Design B", "Design C", "Design D"], correct: "Design B" },
      { text: `What are the theoretical foundations of ${topicName}?`, options: ["Theory A", "Theory B", "Theory C", "Theory D"], correct: "Theory B" },
      { text: `Compare ${topicName} with alternative approaches.`, options: ["Comparison A", "Comparison B", "Comparison C", "Comparison D"], correct: "Comparison A" },
      { text: `How can ${topicName} be extended or improved?`, options: ["Extension A", "Extension B", "Extension C", "Extension D"], correct: "Extension B" },
    ],
  };

  return questions[difficulty] || questions.Medium;
}

async function ensureDefaultQuizesAndQuestions() {
  try {
    const quizCount = await Quiz.countDocuments();
    if (quizCount > 0) {
      return; // Already seeded
    }

    const categories = await QuizCategory.find();
    console.log(`Found ${categories.length} categories to seed quizzes for`);

    for (const category of categories) {
      const categorySlug = category.slug;
      const topics = QUIZ_TOPICS_DATA[categorySlug] || [];

      console.log(`Seeding ${topics.length} topics for category: ${categorySlug}`);

      for (const topic of topics) {
        // Create quizzes for each difficulty level
        for (const difficulty of ["Easy", "Medium", "Hard"]) {
          const quiz = new Quiz({
            quiz_title: `${topic.title} - ${difficulty}`,
            category: category._id,
            time_limit: difficulty === "Easy" ? 10 : difficulty === "Medium" ? 15 : 20,
            difficulty_level: difficulty,
            description: `${difficulty} level quiz on ${topic.title}. ${topic.description}`,
            passing_score: difficulty === "Easy" ? 60 : difficulty === "Medium" ? 70 : 80,
            total_questions: 5,
            status_or_badge: "Active",
          });

          const savedQuiz = await quiz.save();

          // Generate and save questions
          const questionTexts = generateQuestionsForQuiz(topic.title, difficulty);
          const questionDocs = questionTexts.map((q, idx) => ({
            quiz_id: savedQuiz._id,
            question_text: `${q.text} (Question ${idx + 1})`,
            options: q.options,
            correct_answer: q.correct,
            difficulty: difficulty,
            explanation: `This is the explanation for ${topic.title} - ${difficulty} level question ${idx + 1}.`,
          }));

          await Question.insertMany(questionDocs);
        }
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
  const existingCount = await QuizCategory.countDocuments();
  if (existingCount === 0) {
    await QuizCategory.insertMany(DEFAULT_QUIZ_CATEGORIES);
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
    await ensureDefaultQuizCategories();

    const categories = await QuizCategory.find().sort({ display_order: 1, createdAt: 1 });

    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const quizCount = await Quiz.countDocuments({ category: category._id });

        return {
          ...category.toObject(),
          quiz_count: quizCount,
          quizzes_label: quizCount > 0 ? `${quizCount} QUIZZES` : category.quizzes_label || "0 QUIZZES",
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
