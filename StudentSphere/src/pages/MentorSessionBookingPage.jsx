import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { getMentorAvailability } from '../utils/mentorSessionApi'

const fallbackMentor = {
  name: 'Mentor',
  role: 'Senior Mentor',
  tags: ['Mentoring'],
  rating: 'N/A',
  reviews: 0,
  image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=80',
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

function MentorSessionBookingPage() {
  const navigate = useNavigate()
  const { mentorSlug } = useParams()

  const [mentor, setMentor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [availability, setAvailability] = useState({})
  const [selectedSessionType, setSelectedSessionType] = useState('standard_session_1h')
  const [mentorPricing, setMentorPricing] = useState({})
  const [currentMonthDate, setCurrentMonthDate] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), today.getDate())
  })
  const [selectedTime, setSelectedTime] = useState('09:00 AM')

  const timeSlots = ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:00 PM', '03:30 PM', '04:30 PM', '05:00 PM']
  const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  // Session type options with display info
  const sessionTypes = [
    { id: 'intro_call_30m', label: 'Intro Call', duration: '30 minutes', durationMinutes: 30, key: 'intro_call_30m' },
    { id: 'standard_session_1h', label: 'Standard Session', duration: '1 hour', durationMinutes: 60, key: 'standard_session_1h' },
    { id: 'monthly_retainer', label: 'Monthly Retainer', duration: 'Per month', durationMinutes: 2400, key: 'monthly_retainer' },
  ]

  // Get current session fee based on selected type
  const currentSessionFee = mentorPricing[selectedSessionType] || mentorPricing.standard_session_1h || 50
  const currentSessionTypeInfo = sessionTypes.find(st => st.id === selectedSessionType)

  // Fetch mentor data
  useEffect(() => {
    const fetchMentorData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/mentors/${mentorSlug}`)
        if (response.ok) {
          const data = await response.json()
          const mentorData = data.mentor || {}
          const pricing = mentorData.session_pricing || {}
          const defaultFee = Number(pricing.standard_session_1h ?? mentorData.hourly_rate ?? 50)
          
          setMentorPricing(pricing)
          setMentor({
            id: mentorData._id,
            name: mentorData.name || fallbackMentor.name,
            role: mentorData.primary_expertise || fallbackMentor.role,
            tags: mentorData.specialties ? (Array.isArray(mentorData.specialties) ? mentorData.specialties : [mentorData.specialties]) : [mentorData.primary_expertise] || [],
            rating: mentorData.rating || fallbackMentor.rating,
            reviews: mentorData.reviewsCount || fallbackMentor.reviews,
            image: mentorData.profile_pic ? `/uploads/profilePics/${mentorData.profile_pic}` : fallbackMentor.image,
            sessionFee: defaultFee,
          })
        } else {
          setMentor({ ...fallbackMentor, id: mentorSlug, sessionFee: 50 })
          setMentorPricing({})
        }
      } catch (error) {
        console.error('Error fetching mentor:', error)
        setMentor({ ...fallbackMentor, id: mentorSlug, sessionFee: 50 })
        setMentorPricing({})
      } finally {
        setLoading(false)
      }
    }

    fetchMentorData()
  }, [mentorSlug])

  // Fetch availability for current month
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!mentor?.id) return
      try {
        const data = await getMentorAvailability(mentor.id, currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1)
        setAvailability(data.data?.bookedDates || {})
      } catch (error) {
        console.error('Error fetching availability:', error)
        setAvailability({})
      }
    }

    fetchAvailability()
  }, [mentor?.id, currentMonthDate])

  return (
    <div className="mentor-booking-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink to="/mentor" className="text-decoration-none text-secondary">Mentors</NavLink>
            <span className="mx-2">›</span>
            <NavLink to={`/mentor/${mentorSlug}`} className="text-decoration-none text-secondary">
              {mentor?.name || 'Mentor'}
            </NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Book a Session</span>
          </p>

          {loading ? (
            <div className="container py-5 text-center text-secondary">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading mentor details...</p>
            </div>
          ) : (
            <div className="row g-3 g-lg-4">
              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm mentor-booking-mentor-card mb-3">
                  <img src={mentor?.image} alt={mentor?.name} className="mentor-booking-photo" />
                  <div className="card-body p-3 p-md-4">
                    <p className="small text-warning mb-1">★ {mentor?.rating} ({mentor?.reviews} reviews)</p>
                    <h1 className="h4 fw-bold mb-1">{mentor?.name}</h1>
                    <p className="text-secondary mb-2">{mentor?.role}</p>

                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {mentor?.tags?.map((tag) => (
                        <span className="mentor-tag" key={tag}>{tag}</span>
                      ))}
                    </div>

                    <button type="button" className="btn btn-light border w-100 fw-semibold" onClick={() => navigate(`/mentor/${mentorSlug}`)}>
                      View Full Profile ↗
                    </button>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mentor-booking-session-types-card mb-3">
                  <div className="card-body p-3 p-md-4">
                    <h3 className="h6 fw-bold mb-3">Select Session Type</h3>
                    <div className="d-grid gap-2">
                      {sessionTypes.map((type) => {
                        const price = mentorPricing[type.key]
                        const isAvailable = price !== undefined && price !== null
                        const isSelected = selectedSessionType === type.id
                        return (
                          <button
                            key={type.id}
                            type="button"
                            className={`btn text-start p-3 border rounded-2 ${isSelected ? 'btn-primary' : 'btn-light'}`}
                            onClick={() => setSelectedSessionType(type.id)}
                            disabled={!isAvailable}
                            title={!isAvailable ? 'This session type is not available' : ''}
                          >
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <p className={`mb-1 fw-semibold ${isSelected ? 'text-white' : 'text-dark'}`}>{type.label}</p>
                                <p className={`mb-0 small ${isSelected ? 'text-white-50' : 'text-secondary'}`}>{type.duration}</p>
                              </div>
                              <p className={`mb-0 fw-bold ${isSelected ? 'text-white' : 'text-primary'}`}>
                                {isAvailable ? `₹${price}` : 'N/A'}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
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
                        <span>{currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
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
                      {buildMonthGrid(currentMonthDate).map((dayCell) => {
                        const isActive =
                          dayCell.dateValue &&
                          dayCell.dateValue.getFullYear() === selectedDate.getFullYear() &&
                          dayCell.dateValue.getMonth() === selectedDate.getMonth() &&
                          dayCell.dateValue.getDate() === selectedDate.getDate()

                        const dateKey = dayCell.dateValue
                          ? `${dayCell.dateValue.getFullYear()}-${dayCell.dateValue.getMonth() + 1}-${dayCell.dateValue.getDate()}`
                          : null
                        const isBooked = dateKey && availability[dateKey]
                        const isFuture = dayCell.dateValue && dayCell.dateValue >= new Date()

                        return (
                          <button
                            key={dayCell.key}
                            type="button"
                            className={`booking-day-btn ${isActive ? 'active' : ''} ${isBooked ? 'booked' : ''}`}
                            disabled={!dayCell.dateValue || isBooked || !isFuture}
                            title={isBooked ? 'Fully booked' : ''}
                            onClick={() => dayCell.dateValue && setSelectedDate(dayCell.dateValue)}
                          >
                            {dayCell.dayNumber || ''}
                            {isBooked && <small>✕</small>}
                          </button>
                        )
                      })}
                    </div>

                    <h3 className="h6 fw-bold mb-3">
                      Available Time Slots for {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </h3>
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
                        <p className="small fw-semibold mb-0">Selected: {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at {selectedTime}</p>
                        <p className="small text-secondary mb-0">Duration: 60 minutes</p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary px-4"
                        onClick={() =>
                          navigate(`/mentor/${mentorSlug}/book-session/details`, {
                            state: {
                              mentor: { ...mentor, sessionFee: currentSessionFee },
                              bookingSelection: {
                                date: selectedDate.toISOString(),
                                dateLabel: selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                                time: selectedTime,
                              },
                              sessionDetails: {
                                durationMinutes: currentSessionTypeInfo?.durationMinutes || 60,
                                sessionFee: currentSessionFee,
                                sessionType: selectedSessionType,
                                sessionTypeLabel: currentSessionTypeInfo?.label || 'Standard Session',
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
          )}
        </div>
      </main>

      <Footer variant="main" />
    </div>
  )
}

export default MentorSessionBookingPage
