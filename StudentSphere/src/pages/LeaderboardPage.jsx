import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

const rankingRows = [
  { rank: '#4', name: 'Jordan Lee', subject: 'Computer Science', points: '2,080', quizzes: 48, badges: '⚝ ◍ ⚡' },
  { rank: '#5', name: 'Emily Watson', subject: 'Physics', points: '1,945', quizzes: 42, badges: '◉ ⚡' },
  { rank: '#6', name: 'David Kim', subject: 'Engineering', points: '1,890', quizzes: 39, badges: '◌ ⚝' },
  { rank: '#7', name: 'Maria Garcia', subject: 'Biological Sciences', points: '1,720', quizzes: 35, badges: '⚡ ♡' },
  { rank: '#8', name: 'Kevin Smith', subject: 'Mathematics', points: '1,650', quizzes: 31, badges: '🏆' },
]

function LeaderboardPage() {
  return (
    <div className="leaderboard-page bg-body-tertiary">
      <Header variant="main" showSearch />

      <section className="py-4 py-lg-5 border-bottom">
        <div className="container">
          <h1 className="fw-bold mb-1">Leaderboard - Top Performers</h1>
          <p className="text-secondary mb-4 small">
            Celebrating the academic excellence of our highest achieving students this month.
          </p>

          <div className="row g-3 align-items-end mb-4">
            <div className="col-12 col-lg-4 order-2 order-lg-1">
              <div className="card border-0 shadow-sm rounded-4 leaderboard-podium-card">
                <div className="card-body text-center py-4">
                  <img
                    src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=320&q=80"
                    alt="Sarah Chen"
                    className="podium-avatar podium-silver mb-3"
                  />
                  <h2 className="h4 fw-bold mb-1">Sarah Chen</h2>
                  <p className="h3 mb-1 leaderboard-score">2,310 <span className="small text-secondary">PTS</span></p>
                  <p className="small text-secondary mb-0">◉ Logic Master</p>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4 order-1 order-lg-2">
              <div className="text-center mb-2 trophy-icon">🏆</div>
              <div className="card border-0 shadow rounded-4 leaderboard-podium-card champion-card">
                <div className="card-body text-center py-4">
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=320&q=80"
                    alt="Alex Johnson"
                    className="podium-avatar podium-gold mb-3"
                  />
                  <h2 className="h3 fw-bold mb-1">Alex Johnson</h2>
                  <p className="display-6 fw-bold mb-1 leaderboard-score">2,540 <span className="small text-secondary">PTS</span></p>
                  <p className="small text-secondary mb-0">◎ Master of Algorithms</p>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4 order-3">
              <div className="card border-0 shadow-sm rounded-4 leaderboard-podium-card">
                <div className="card-body text-center py-4">
                  <img
                    src="https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=320&q=80"
                    alt="Mike Ross"
                    className="podium-avatar podium-bronze mb-3"
                  />
                  <h2 className="h4 fw-bold mb-1">Mike Ross</h2>
                  <p className="h3 mb-1 leaderboard-score">2,150 <span className="small text-secondary">PTS</span></p>
                  <p className="small text-secondary mb-0">◍ Quick Learner</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Time Period</h3>
                  <div className="d-grid gap-2">
                    <button type="button" className="btn btn-sm btn-light text-start">Weekly</button>
                    <button type="button" className="btn btn-sm btn-primary text-start">Monthly</button>
                    <button type="button" className="btn btn-sm btn-light text-start">All Time</button>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm rounded-4 mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Categories</h3>
                  <div className="d-grid gap-2 small">
                    <label className="d-flex align-items-center gap-2"><input type="checkbox" defaultChecked /> All Categories</label>
                    <label className="d-flex align-items-center gap-2"><input type="checkbox" /> Programming</label>
                    <label className="d-flex align-items-center gap-2"><input type="checkbox" /> Mathematics</label>
                    <label className="d-flex align-items-center gap-2"><input type="checkbox" /> Data Science</label>
                    <label className="d-flex align-items-center gap-2"><input type="checkbox" /> Architecture</label>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm rounded-4 my-rank-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">My Rank</h3>
                  <p className="small text-secondary mb-1">You are currently</p>
                  <p className="h4 fw-bold mb-3">#42<span className="small text-secondary ms-1">nd of 1,240</span></p>
                  <button type="button" className="btn btn-sm btn-light border w-100">View My Stats</button>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-9">
              <div className="card border-0 shadow-sm rounded-4 leaderboard-table-card">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th className="small text-uppercase text-secondary fw-semibold">Rank</th>
                        <th className="small text-uppercase text-secondary fw-semibold">Student</th>
                        <th className="small text-uppercase text-secondary fw-semibold">Points</th>
                        <th className="small text-uppercase text-secondary fw-semibold">Quizzes</th>
                        <th className="small text-uppercase text-secondary fw-semibold">Badges</th>
                        <th className="small text-uppercase text-secondary fw-semibold"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankingRows.map((row) => (
                        <tr key={row.rank}>
                          <td className="text-secondary fw-semibold">{row.rank}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80"
                                alt={row.name}
                                className="table-avatar"
                              />
                              <div>
                                <p className="mb-0 fw-semibold">{row.name}</p>
                                <p className="small text-secondary mb-0">{row.subject}</p>
                              </div>
                            </div>
                          </td>
                          <td className="fw-semibold">{row.points}</td>
                          <td>{row.quizzes}</td>
                          <td className="text-primary">{row.badges}</td>
                          <td className="text-primary fw-bold">›</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="text-center py-3">
                  <button type="button" className="btn btn-link small text-decoration-none fw-semibold">
                    Load more students ▾
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default LeaderboardPage
