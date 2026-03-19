import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

const categories = [
  'Artificial Intelligence',
  'Sustainability',
  'FinTech',
  'HealthTech',
  'Biotechnology',
  'Social Impact',
  'Education Technology',
]

function SubmitIdeaPage() {
  const navigate = useNavigate()
  const [ideaTitle, setIdeaTitle] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [attachments, setAttachments] = useState(['project_proposal_draft.pdf'])

  const handleSubmit = (event) => {
    event.preventDefault()
    window.alert('Your idea has been submitted successfully for review.')
    navigate('/ideas-hub')
  }

  return (
    <div className="submit-idea-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="fw-bold mb-2">Submit an Idea</h1>
            <p className="text-secondary mb-0 submit-idea-subtitle mx-auto">
              Share your academic project or campus improvement proposal with the Student Sphere community.
            </p>
          </div>

          <div className="card border-0 shadow-sm submit-idea-card mx-auto">
            <div className="submit-idea-banner text-center text-white p-4">
              <p className="mb-1 fs-4">◉</p>
              <p className="small mb-0 text-uppercase fw-semibold">Project Proposal Form</p>
            </div>

            <div className="card-body p-3 p-md-4 p-xl-5">
              <form onSubmit={handleSubmit} className="d-grid gap-3">
                <div>
                  <label className="form-label submit-idea-label">Idea Title</label>
                  <input
                    className="form-control submit-idea-input"
                    placeholder="e.g., Campus Rooftop Garden Initiative"
                    value={ideaTitle}
                    onChange={(event) => setIdeaTitle(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label submit-idea-label">Category</label>
                  <select
                    className="form-select submit-idea-input"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label submit-idea-label">Description</label>
                  <div className="submit-editor-toolbar">B I ≡ • ✉</div>
                  <textarea
                    className="form-control submit-idea-textarea"
                    rows="6"
                    placeholder="Describe your idea in detail... What problem does it solve? How will it be implemented?"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                  ></textarea>
                </div>

                <div>
                  <label className="form-label submit-idea-label">Attachments</label>
                  <button type="button" className="btn submit-idea-upload-box w-100" onClick={() => setAttachments((prev) => [...prev, 'supporting_notes.pdf'])}>
                    Drop your files here or <span>browse</span>
                    <small>Upload PDF, PNG, JPG (Max 10MB per file)</small>
                  </button>

                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {attachments.map((file, index) => (
                      <span className="submit-file-chip" key={`${file}-${index}`}>
                        {file}
                      </span>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary submit-idea-submit-btn mt-2">
                  Submit for Feedback ▷
                </button>
              </form>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-4 small text-secondary mt-3 flex-wrap">
            <span>◌ Secure & Private</span>
            <span>◌ Publicly Visible</span>
            <span>◌ Your IP Protected</span>
          </div>

          <div className="text-center mt-3">
            <NavLink to="/ideas-hub" className="btn btn-link text-decoration-none">← Back to Ideas Hub</NavLink>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  )
}

export default SubmitIdeaPage
