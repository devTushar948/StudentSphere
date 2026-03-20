import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

const mentorProfiles = {
  'dr-sarah-jenkins': {
    name: 'Dr. Sarah Jenkins',
    role: 'Senior Research Mentor',
    tags: ['Academic Writing', 'Data Science', 'Career Coaching'],
    rating: '4.9',
    reviews: 128,
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
  },
  'marcus-chen': {
    name: 'Marcus Chen',
    role: 'Lead Product Mentor',
    tags: ['UX Design', 'Product Strategy', 'Portfolio'],
    rating: '4.8',
    reviews: 98,
    image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=900&q=80',
  },
  'aisha-khan': {
    name: 'Aisha Khan',
    role: 'Machine Learning Mentor',
    tags: ['Python', 'SQL', 'Machine Learning'],
    rating: '5.0',
    reviews: 152,
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80',
  },
}

const fallbackMentor = {
  name: 'Alex Rivera',
  role: 'Senior Mentor',
  tags: ['System Design', 'Career Coaching', 'React'],
  rating: '4.9',
  reviews: 124,
  image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=80',
}

const timeSlots = ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:00 PM', '03:30 PM', '04:30 PM', '05:00 PM']
const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatSlugName(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function buildOneHourRange(timeLabel) {
  const [time, meridiem] = timeLabel.split(' ')
  const [hourText, minuteText] = time.split(':')
  let hour = Number(hourText)

  if (meridiem === 'PM' && hour !== 12) {
    hour += 12
  }

  if (meridiem === 'AM' && hour === 12) {
    hour = 0
  }

  const endHour24 = (hour + 1) % 24
  const endMeridiem = endHour24 >= 12 ? 'PM' : 'AM'
  const endHour12 = endHour24 % 12 === 0 ? 12 : endHour24 % 12
  const endHourText = String(endHour12).padStart(2, '0')

  return `${timeLabel} - ${endHourText}:${minuteText} ${endMeridiem}`
}

function buildMonthGrid(baseMonthDate) {
  const year = baseMonthDate.getFullYear()
  const month = baseMonthDate.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = []

  for (let index = 0; index < firstWeekday; index += 1) {
    days.push({ key: `empty-${index}`, dayNumber: null, dateValue: null })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({
      key: `${year}-${month + 1}-${day}`,
      dayNumber: day,
      dateValue: new Date(year, month, day),
    })
  }

  return days
}

function MentorSessionBookingPage() {
  const navigate = useNavigate()
  const { mentorSlug } = useParams()

  const mentor = mentorProfiles[mentorSlug] || {
    ...fallbackMentor,
    name: formatSlugName(mentorSlug) || fallbackMentor.name,
  }

  const [currentMonthDate, setCurrentMonthDate] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), today.getDate())
  })
  const [selectedTime, setSelectedTime] = useState('11:30 AM')

  const monthLabel = useMemo(
    () => currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [currentMonthDate]
  )
  const monthGrid = useMemo(() => buildMonthGrid(currentMonthDate), [currentMonthDate])
  const selectedDateLabel = useMemo(
    () => selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    [selectedDate]
  )
  const selectedDateTitle = useMemo(
    () => selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    [selectedDate]
  )
  const selectionText = useMemo(
    () => `Selected: ${selectedDateLabel} at ${selectedTime}`,
    [selectedDateLabel, selectedTime]
  )

  return (
    <div className="mentor-booking-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink to="/mentor" className="text-decoration-none text-secondary">Mentors</NavLink>
            <span className="mx-2">›</span>
            <NavLink to={`/mentor/${mentorSlug}`} className="text-decoration-none text-secondary">{mentor.name}</NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Book a Session</span>
          </p>

          <div className="row g-3 g-lg-4">
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm mentor-booking-mentor-card mb-3">
                <img src={mentor.image} alt={mentor.name} className="mentor-booking-photo" />
                <div className="card-body p-3 p-md-4">
                  <p className="small text-warning mb-1">★ {mentor.rating} ({mentor.reviews} reviews)</p>
                  <h1 className="h4 fw-bold mb-1">{mentor.name}</h1>
                  <p className="text-secondary mb-2">{mentor.role}</p>

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {mentor.tags.map((tag) => (
                      <span className="mentor-tag" key={tag}>{tag}</span>
                    ))}
                  </div>

                  <button type="button" className="btn btn-light border w-100 fw-semibold" onClick={() => navigate(`/mentor/${mentorSlug}`)}>
                    View Full Profile ↗
                  </button>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-booking-help-card">
                <div className="card-body p-3 p-md-4">
                  <p className="fw-semibold text-primary mb-1">Need Help?</p>
                  <p className="small text-secondary mb-0">
                    If you're unsure about the session length or topic, feel free to send {mentor.name.split(' ')[0]} a message first.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm mentor-booking-calendar-card h-100">
                <div className="card-body p-3 p-md-4 p-xl-5">
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                    <div>
                      <h2 className="h3 fw-bold mb-1">Select Date & Time</h2>
                      <p className="small text-secondary mb-0">All times are shown in your local timezone (GMT+5:30).</p>
                    </div>
                    <div className="booking-month-switch">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          setCurrentMonthDate(
                            (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                          )
                        }
                      >
                        ‹
                      </button>
                      <span>{monthLabel}</span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          setCurrentMonthDate(
                            (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                          )
                        }
                      >
                        ›
                      </button>
                    </div>
                  </div>

                  <div className="booking-weekdays">
                    {weekdayLabels.map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                  </div>

                  <div className="booking-days-grid mb-4">
                    {monthGrid.map((dayCell) => {
                      const isActive =
                        dayCell.dateValue &&
                        dayCell.dateValue.getFullYear() === selectedDate.getFullYear() &&
                        dayCell.dateValue.getMonth() === selectedDate.getMonth() &&
                        dayCell.dateValue.getDate() === selectedDate.getDate()

                      return (
                        <button
                          key={dayCell.key}
                          type="button"
                          className={`booking-day-btn ${isActive ? 'active' : ''}`}
                          disabled={!dayCell.dateValue}
                          onClick={() => dayCell.dateValue && setSelectedDate(dayCell.dateValue)}
                        >
                          {dayCell.dayNumber || ''}
                        </button>
                      )
                    })}
                  </div>

                  <h3 className="h6 fw-bold mb-3">Available Time Slots for {selectedDateTitle}</h3>
                  <div className="d-flex flex-wrap gap-2 mb-4">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`btn booking-time-btn ${selectedTime === slot ? 'active' : ''}`}
                        onClick={() => setSelectedTime(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>

                  <div className="booking-footer pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                      <p className="small fw-semibold mb-0">{selectionText}</p>
                      <p className="small text-secondary mb-0">Duration: 60 minutes</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary px-4"
                      onClick={() =>
                        navigate(`/mentor/${mentorSlug}/book-session/details`, {
                          state: {
                            mentor,
                            bookingSelection: {
                              day: selectedDate.getDate(),
                              dateLabel: selectedDateLabel,
                              time: buildOneHourRange(selectedTime),
                            },
                          },
                        })
                      }
                    >
                      Next: Session Details ›
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  )
}

export default MentorSessionBookingPage
