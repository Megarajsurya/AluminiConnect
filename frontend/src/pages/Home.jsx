import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getDashboardPathForRole } from '../utils/roles.js'
import './Home.css'

const benefits = [
  {
    number: '01',
    title: 'Discover real alumni mentors',
    description:
      'Browse verified college alumni by department, company, and role to find mentors aligned with your career goals.',
  },
  {
    number: '02',
    title: 'Pick an available time slot',
    description:
      'View open mentorship slots published directly by alumni and send a structured session request with your questions.',
  },
  {
    number: '03',
    title: 'Track every conversation',
    description:
      'Students track pending, accepted, and past requests while alumni manage incoming mentorship bookings in one dashboard.',
  },
]

const tracks = [
  {
    role: 'For Students',
    title: 'Prepare for placements with clarity',
    points: [
      'Search alumni across departments and companies',
      'Book available 1-on-1 mentorship time slots',
      'Track pending, accepted, and rejected requests',
    ],
    ctaLabel: 'Register as Student',
    ctaTo: '/register/student',
  },
  {
    role: 'For Alumni',
    title: 'Give back on your own schedule',
    points: [
      'Publish open mentorship slots whenever you are free',
      'Review student topics before accepting a session',
      'Monitor your mentorship activity from one dashboard',
    ],
    ctaLabel: 'Register as Alumni Mentor',
    ctaTo: '/register/alumni',
  },
]

function Home() {
  const { user, isAuthenticated } = useAuth()

  return (
    <div className="home-page">
      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Campus mentorship platform
          </p>
          <h1>
            Good advice can
            <br />
            <span>change your direction.</span>
          </h1>
          <p className="hero-description">
            AlumniConnect brings college students and experienced alumni
            together for career guidance, placement preparation, technical doubt
            clarification, and interview readiness.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link
                className="btn btn-primary hero-cta"
                to={getDashboardPathForRole(user?.role)}
              >
                Go to your dashboard <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link className="btn btn-primary hero-cta" to="/register/student">
                  Join as Student <span aria-hidden="true">→</span>
                </Link>
                <Link className="btn btn-secondary hero-cta" to="/register/alumni">
                  Join as Alumni
                </Link>
              </>
            )}
          </div>

          <p className="hero-note">
            Already registered?{' '}
            <Link to="/login" className="hero-inline-link">
              Sign in to your account
            </Link>
          </p>
        </div>

        <div
          className="hero-art"
          aria-label="Illustration of connected alumni and students"
          role="img"
        >
          <div className="art-orbit orbit-outer" />
          <div className="art-orbit orbit-inner" />
          <div className="art-sun" />
          <div className="art-card card-top">
            <span className="card-icon" aria-hidden="true">
              ✳
            </span>
            <span>
              Experience
              <br />
              meets ambition
            </span>
          </div>
          <div className="art-card card-bottom">
            <span className="card-avatars" aria-hidden="true">
              <i>S</i>
              <i>A</i>
              <i>M</i>
            </span>
            <span>Real 1-on-1 mentorship</span>
          </div>
          <div className="art-center">
            <span className="center-spark" aria-hidden="true">
              ✳
            </span>
            <span>
              Ideas grow
              <br />
              in good company.
            </span>
          </div>
        </div>
      </section>

      <section className="purpose-section" id="about">
        <div className="purpose-inner">
          <div className="section-heading">
            <p className="eyebrow">A bridge between campus and career</p>
            <h2>One conversation can open up a new perspective.</h2>
          </div>
          <p className="purpose-copy">
            Preparing for campus placements and early-career interviews is
            easier when you can ask honest questions to graduates who have
            already navigated the exact same transition.
          </p>
        </div>
      </section>

      <section className="steps-section" id="how-it-works">
        <div className="steps-heading">
          <p className="eyebrow">Mentorship, made practical</p>
          <h2>How AlumniConnect works.</h2>
        </div>
        <div className="benefit-grid">
          {benefits.map((benefit) => (
            <article className="benefit-card" key={benefit.number}>
              <span className="benefit-number">{benefit.number}</span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tracks-section">
        <div className="tracks-grid">
          {tracks.map((track) => (
            <article className="track-card" key={track.role}>
              <p className="eyebrow">{track.role}</p>
              <h3>{track.title}</h3>
              <ul className="track-list">
                {track.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link className="btn btn-primary" to={track.ctaTo}>
                {track.ctaLabel} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
