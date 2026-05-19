import dotenv from 'dotenv'
import connectDB from '../config/database.js'
import Quiz from '../model/Quiz.js'
import Question from '../model/Question.js'
import QuizCategory from '../model/QuizCategory.js'

dotenv.config()

const topicDifficulties = ['Easy', 'Easy', 'Medium', 'Medium', 'Hard']

async function cleanup() {
  await connectDB()
  const categories = await QuizCategory.find()
  for (const category of categories) {
    const allowedTitles = topicDifficulties.map((d, i) => `${category.category_name} - Topic ${i + 1} (${d})`)
    const otherQuizzes = await Quiz.find({ category: category._id, quiz_title: { $nin: allowedTitles } })
    if (otherQuizzes.length === 0) {
      console.log(`${category.category_name}: no old quizzes to remove`)
      continue
    }
    const ids = otherQuizzes.map((q) => q._id)
    await Question.deleteMany({ quiz_id: { $in: ids } })
    const del = await Quiz.deleteMany({ _id: { $in: ids } })
    console.log(`Removed ${del.deletedCount} quizzes for category ${category.category_name}`)
  }
  process.exit(0)
}

cleanup().catch((err) => {
  console.error('Cleanup failed', err)
  process.exit(1)
})
