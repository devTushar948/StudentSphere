import { useEffect, useMemo, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { getGlobalLeaderboard } from '../utils/leaderboardApi'
import { getUserId } from '../utils/auth'

function formatPoints(value) {
  return new Intl.NumberFormat().format(Number(value || 0))
}

function getOrdinalSuffix(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 'th'

  const remainder100 = number % 100
  if (remainder100 >= 11 && remainder100 <= 13) return 'th'

  switch (number % 10) {
    case 1:
      return 'st'
    case 2:
      return 'nd'
    case 3:
      return 'rd'
    default:
      return 'th'
  }
}

function extractTopicFromQuizTitle(title = '') {
  return String(title).split(' - ')[0] || 'Quiz'
}

function getBadgeSymbol(badge = '') {
  const normalized = String(badge).toLowerCase()
  if (normalized === 'gold') return '🏆'
  if (normalized === 'silver') return '⚝'
  if (normalized === 'platinum') return '⚡'
  return '◍'
}

function getProfilePicUrl(profilePic) {
  if (!profilePic) return ''
  if (String(profilePic).startsWith('http://') || String(profilePic).startsWith('https://')) return String(profilePic)
  return `http://localhost:5000/uploads/profilePics/${profilePic}`
}

function getEntryDate(entry) {
  const rawValue = entry?.attempt_date || entry?.createdAt || entry?.updatedAt
  const parsedDate = new Date(rawValue)
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
}

function isWithinPeriod(entry, period) {
  if (period === 'all') return true

  const entryDate = getEntryDate(entry)
  if (!entryDate) return false

  const now = new Date()
  const diffMs = now.getTime() - entryDate.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)

  if (period === 'weekly') return diffDays <= 7
  if (period === 'monthly') return diffDays <= 30

  return true
}

function LeaderboardPage() {
  const [leaderboardRows, setLeaderboardRows] = useState([])
  const [myRankEntry, setMyRankEntry] = useState(null)
  const [totalEntries, setTotalEntries] = useState(0)
  const [selectedPeriod, setSelectedPeriod] = useState('monthly')

  useEffect(() => {
    let mounted = true

    const loadLeaderboard = async () => {
      try {
        const response = await getGlobalLeaderboard(1, 1000)
        if (!mounted) return

        const rows = response?.leaderboard || []
        setLeaderboardRows(rows)
        setTotalEntries(response?.pagination?.total || rows.length)

        const currentUserId = getUserId()
        if (currentUserId) {
          const currentUserEntry = rows.find((entry) => String(entry.user_id?._id || entry.user_id?.id || entry.user_id) === String(currentUserId))
          setMyRankEntry(currentUserEntry || null)
        } else {
          setMyRankEntry(null)
        }
      } catch (error) {
        console.error('Error loading leaderboard data:', error)
        if (mounted) {
          setLeaderboardRows([])
          setMyRankEntry(null)
          setTotalEntries(0)
        }
      }
    }

    loadLeaderboard()

    return () => {
      mounted = false
    }
  }, [])

  const filteredRows = useMemo(
    () => leaderboardRows.filter((entry) => isWithinPeriod(entry, selectedPeriod)),
    [leaderboardRows, selectedPeriod]
  )

  // Aggregate scores by user - sum all their attempts and apply multiplier
  const aggregatedByUser = useMemo(() => {
    const userMap = {}
    
    filteredRows.forEach((entry) => {
      const userKey = String(entry.user_id?._id || entry.user_id?.id || entry.user_id || '')
      if (!userKey) return
      
      if (!userMap[userKey]) {
        userMap[userKey] = {
          user_id: entry.user_id,
          cumulative_score: 0,
          attempts: 0,
          badges: [],
          last_attempt_date: entry.attempt_date,
          entries: [],
        }
      }
      
      userMap[userKey].cumulative_score += entry.score || 0
      userMap[userKey].attempts += 1
      userMap[userKey].badges.push(entry.badge)
      userMap[userKey].entries.push(entry)
      
      if (new Date(entry.attempt_date) > new Date(userMap[userKey].last_attempt_date)) {
        userMap[userKey].last_attempt_date = entry.attempt_date
      }
    })
    
    // Convert to array and sort by cumulative score descending
    return Object.values(userMap).sort((a, b) => b.cumulative_score - a.cumulative_score)
  }, [filteredRows])

  // Add rank to aggregated data
  const rankedUsers = useMemo(() => {
    return aggregatedByUser.map((user, index) => ({
      ...user,
      rank: index + 1,
    }))
  }, [aggregatedByUser])

  const podiumRows = rankedUsers.slice(0, 3)
  const tableRows = rankedUsers.slice(3)
  const podiumCards = [podiumRows[1], podiumRows[0], podiumRows[2]]
  const myFilteredRankEntry = rankedUsers.find((entry) => String(entry.user_id?._id || entry.user_id?.id || entry.user_id) === String(getUserId() || ''))
  const myRankNumber = myFilteredRankEntry?.rank || null
  const myRankDisplay = myRankNumber ? `#${myRankNumber}${getOrdinalSuffix(myRankNumber)}` : '#--'
  const myTotalDisplay = rankedUsers.length ? new Intl.NumberFormat().format(rankedUsers.length) : '--'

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
            {podiumCards[0] && (
              <div className="col-12 col-lg-4 order-2 order-lg-1">
                <div className="card border-0 shadow-sm rounded-4 leaderboard-podium-card">
                  <div className="card-body text-center py-4">
                    {podiumCards[0]?.user_id?.profile_pic ? (
                      <img
                        src={getProfilePicUrl(podiumCards[0].user_id.profile_pic)}
                        alt={podiumCards[0]?.user_id?.name || 'Leaderboard student'}
                        className="podium-avatar podium-silver mb-3"
                      />
                    ) : (
                      <div className="podium-avatar podium-silver mb-3" />
                    )}
                    <h2 className="h4 fw-bold mb-1">{podiumCards[0]?.user_id?.name || ''}</h2>
                    <p className="h3 mb-1 leaderboard-score">{formatPoints(podiumCards[0]?.cumulative_score)} <span className="small text-secondary">PTS</span></p>
                    <p className="small text-secondary mb-0">{getBadgeSymbol(podiumCards[0]?.badges?.[0])} {podiumCards[0]?.attempts} Quiz{podiumCards[0]?.attempts !== 1 ? 'zes' : ''}</p>
                  </div>
                </div>
              </div>
            )}

            {podiumCards[1] && (
              <div className="col-12 col-lg-4 order-1 order-lg-2">
                <div className="text-center mb-2 trophy-icon">🏆</div>
                <div className="card border-0 shadow rounded-4 leaderboard-podium-card champion-card">
                  <div className="card-body text-center py-4">
                    {podiumCards[1]?.user_id?.profile_pic ? (
                      <img
                        src={getProfilePicUrl(podiumCards[1].user_id.profile_pic)}
                        alt={podiumCards[1]?.user_id?.name || 'Leaderboard student'}
                        className="podium-avatar podium-gold mb-3"
                      />
                    ) : (
                      <div className="podium-avatar podium-gold mb-3" />
                    )}
                    <h2 className="h3 fw-bold mb-1">{podiumCards[1]?.user_id?.name || ''}</h2>
                    <p className="display-6 fw-bold mb-1 leaderboard-score">{formatPoints(podiumCards[1]?.cumulative_score)} <span className="small text-secondary">PTS</span></p>
                    <p className="small text-secondary mb-0">{getBadgeSymbol(podiumCards[1]?.badges?.[0])} {podiumCards[1]?.attempts} Quiz{podiumCards[1]?.attempts !== 1 ? 'zes' : ''}</p>
                  </div>
                </div>
              </div>
            )}

            {podiumCards[2] && (
              <div className="col-12 col-lg-4 order-3">
                <div className="card border-0 shadow-sm rounded-4 leaderboard-podium-card">
                  <div className="card-body text-center py-4">
                    {podiumCards[2]?.user_id?.profile_pic ? (
                      <img
                        src={getProfilePicUrl(podiumCards[2].user_id.profile_pic)}
                        alt={podiumCards[2]?.user_id?.name || 'Leaderboard student'}
                        className="podium-avatar podium-bronze mb-3"
                      />
                    ) : (
                      <div className="podium-avatar podium-bronze mb-3" />
                    )}
                    <h2 className="h4 fw-bold mb-1">{podiumCards[2]?.user_id?.name || ''}</h2>
                    <p className="h3 mb-1 leaderboard-score">{formatPoints(podiumCards[2]?.cumulative_score)} <span className="small text-secondary">PTS</span></p>
                    <p className="small text-secondary mb-0">{getBadgeSymbol(podiumCards[2]?.badges?.[0])} {podiumCards[2]?.attempts} Quiz{podiumCards[2]?.attempts !== 1 ? 'zes' : ''}</p>
                  </div>
                </div>
              </div>
            )}

          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Time Period</h3>
                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className={`btn btn-sm text-start ${selectedPeriod === 'weekly' ? 'btn-primary' : 'btn-light'}`}
                      onClick={() => setSelectedPeriod('weekly')}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm text-start ${selectedPeriod === 'monthly' ? 'btn-primary' : 'btn-light'}`}
                      onClick={() => setSelectedPeriod('monthly')}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm text-start ${selectedPeriod === 'all' ? 'btn-primary' : 'btn-light'}`}
                      onClick={() => setSelectedPeriod('all')}
                    >
                      All Time
                    </button>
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
                  <p className="h4 fw-bold mb-3">{myRankDisplay}<span className="small text-secondary ms-1">of {myTotalDisplay}</span></p>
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
                      {tableRows.map((row) => (
                        <tr key={String(row.user_id?._id || row.user_id?.id || row.user_id)}>
                          <td className="text-secondary fw-semibold">#{row.rank}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={row.user_id?.profile_pic ? getProfilePicUrl(row.user_id.profile_pic) : 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80'}
                                alt={row.user_id?.name || 'Student'}
                                className="table-avatar"
                              />
                              <div>
                                <p className="mb-0 fw-semibold">{row.user_id?.name || 'No data'}</p>
                                <p className="small text-secondary mb-0">{row.attempts} Quiz{row.attempts !== 1 ? 'zes' : ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="fw-semibold">{formatPoints(row.cumulative_score)}</td>
                          <td>{row.attempts}</td>
                          <td className="text-primary">{getBadgeSymbol(row.badges?.[0])}</td>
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
