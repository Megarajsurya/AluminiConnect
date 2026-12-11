import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetchData } from '../hooks/useFetchData.js'
import { userApi } from '../services/api.js'
import { getInitials } from '../utils/formatters.js'
import './WorkspacePages.css'

function AlumniDiscoveryPage() {
  const { data, loading, error, refetch } = useFetchData(
    () => userApi.getAlumniDirectory(),
    { errorMessage: 'Unable to load alumni mentors.' },
  )
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const alumni = useMemo(() => data?.alumni || [], [data])

  const departments = useMemo(
    () =>
      [...new Set(alumni.map((person) => person.department).filter(Boolean))].sort(),
    [alumni],
  )

  const companies = useMemo(
    () =>
      [...new Set(alumni.map((person) => person.company).filter(Boolean))].sort(),
    [alumni],
  )

  const filteredAlumni = useMemo(() => {
    const query = search.trim().toLowerCase()
    return alumni.filter((person) => {
      const matchesQuery =
        !query ||
        `${person.name} ${person.department || ''} ${person.company || ''} ${person.designation || ''}`
          .toLowerCase()
          .includes(query)

      const matchesDepartment =
        !departmentFilter || person.department === departmentFilter
      const matchesCompany = !companyFilter || person.company === companyFilter
      const matchesSlots = !onlyAvailable || person.availableSlotsCount > 0

      return matchesQuery && matchesDepartment && matchesCompany && matchesSlots
    })
  }, [alumni, search, departmentFilter, companyFilter, onlyAvailable])

  const hasFilters = Boolean(
    search.trim() || departmentFilter || companyFilter || onlyAvailable,
  )

  const clearFilters = () => {
    setSearch('')
    setDepartmentFilter('')
    setCompanyFilter('')
    setOnlyAvailable(false)
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Alumni Directory
          </p>
          <h1 className="page-title">Find Alumni Mentors</h1>
          <p className="page-subtitle">
            Search experienced alumni by name, role, company, or department and
            view their open mentorship slots.
          </p>
        </div>

        <Link to="/slots" className="btn btn-primary">
          View All Open Slots
        </Link>
      </header>

      <section className="filter-toolbar" aria-label="Search and filter alumni">
        <input
          type="search"
          className="filter-input"
          aria-label="Search alumni mentors"
          placeholder="Search name, company, designation, or department..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          className="filter-select"
          aria-label="Filter by department"
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
        >
          <option value="">All departments</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Filter by company"
          value={companyFilter}
          onChange={(event) => setCompanyFilter(event.target.value)}
        >
          <option value="">All companies</option>
          {companies.map((company) => (
            <option key={company} value={company}>
              {company}
            </option>
          ))}
        </select>

        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => setOnlyAvailable(event.target.checked)}
          />
          <span>Open slots only</span>
        </label>
      </section>

      <div className="filter-meta-row">
        <span>
          Showing {filteredAlumni.length}{' '}
          {filteredAlumni.length === 1 ? 'mentor' : 'mentors'}
        </span>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        )}
      </div>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading alumni directory...</span>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={refetch}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredAlumni.length > 0 && (
        <div className="cards-grid-3">
          {filteredAlumni.map((person) => (
            <article className="mentor-card" key={person._id}>
              <div className="mentor-card-top">
                <div className="mentor-avatar" aria-hidden="true">
                  {getInitials(person.name)}
                </div>
                <div className="mentor-card-title">
                  <h3>{person.name}</h3>
                  <p className="mentor-role">
                    {person.designation || 'Alumni Mentor'}
                  </p>
                  <p className="mentor-company">
                    {person.company || 'Industry Professional'}
                  </p>
                </div>
              </div>

              <div className="mentor-meta-list">
                <span>
                  {person.department || 'Department not specified'}
                </span>
              </div>

              <div className="mentor-card-footer">
                <span
                  className={`slot-count-pill ${
                    person.availableSlotsCount > 0 ? 'slot-count-pill--open' : ''
                  }`}
                >
                  {person.availableSlotsCount}{' '}
                  {person.availableSlotsCount === 1 ? 'open slot' : 'open slots'}
                </span>

                <Link
                  to={`/alumni/${person._id}`}
                  className="btn btn-primary btn-sm"
                >
                  View Profile →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && filteredAlumni.length === 0 && (
        <div className="empty-state">
          <h3>
            {alumni.length === 0
              ? 'No alumni mentors registered yet'
              : 'No mentors match your current filters'}
          </h3>
          <p>
            {alumni.length === 0
              ? 'Alumni mentors who register on AlumniConnect will appear here automatically.'
              : 'Try broadening your search keywords or clearing a filter.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearFilters}
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default AlumniDiscoveryPage
