import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useConvexAuth } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuthDialog } from '../authDialogContext.js'
import { useKulanStore } from '../store/useKulanStore.js'
import { categories } from '../data.js'

// A date input needs "YYYY-MM-DDTHH:mm" in *local* time. toISOString() would
// give UTC and silently shift the default by the timezone offset.
function defaultStart() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  d.setHours(18, 0, 0, 0)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function CreateEventPage() {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { openSignUp } = useAuthDialog()
  const createEvent = useMutation(api.events.create)
  const generateUploadUrl = useMutation(api.events.generateUploadUrl)

  // The chosen file plus a local preview URL, so the user sees what they picked
  // before anything is uploaded.
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const fileInputRef = useRef(null)

  // The half-written form lives in the store, so navigating away and coming
  // back doesn't throw the draft away.
  const form = useKulanStore((state) => state.draft)
  const updateDraft = useKulanStore((state) => state.updateDraft)
  const resetDraft = useKulanStore((state) => state.resetDraft)
  const setLastCreated = useKulanStore((state) => state.setLastCreated)
  const showNotice = useKulanStore((state) => state.showNotice)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    updateDraft({ [field]: value })
  }

  // The blank draft has no date or category, so fill those in on first visit.
  useEffect(() => {
    const patch = {}
    if (!form.startsAt) patch.startsAt = defaultStart()
    if (!form.category) patch.category = categories[0].name
    if (Object.keys(patch).length > 0) updateDraft(patch)
  }, [form.startsAt, form.category, updateDraft])

  function handleFileChange(e) {
    const picked = e.target.files?.[0]
    if (!picked) return

    if (!picked.type.startsWith('image/')) {
      setError('That file is not an image.')
      return
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('Please choose an image under 5 MB.')
      return
    }

    setError('')
    setFile(picked)
    // createObjectURL is revoked when the picture is replaced or cleared, so
    // the browser doesn't hold the file in memory for the whole session.
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old)
      return URL.createObjectURL(picked)
    })
  }

  function clearFile() {
    setFile(null)
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old)
      return ''
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (isLoading) {
    return (
      <div className="container">
        <div className="page-state"><p className="empty-state">Checking your account…</p></div>
      </div>
    )
  }

  // Gate the whole form rather than letting someone fill it in and then fail.
  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="page-state">
          <h1 className="detail-title">Create an event</h1>
          <p className="empty-state">
            You need an account before you can host an event.
          </p>
          <div className="empty-actions">
            <button className="btn btn-dark btn-lg" onClick={openSignUp}>
              Sign up to continue
            </button>
            <Link to="/" className="btn btn-outline">Back to events</Link>
          </div>
        </div>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // `new Date("2026-09-01T18:00")` parses as local time, which is what the
    // user typed. getTime() turns it into the number the backend stores.
    const startsAt = new Date(form.startsAt).getTime()
    if (Number.isNaN(startsAt)) {
      setError('Please pick a valid date and time.')
      return
    }
    if (startsAt < Date.now()) {
      setError('Pick a date in the future.')
      return
    }
    if (!form.title.trim()) {
      setError('Your event needs a title.')
      return
    }
    if (!form.online && !form.city.trim()) {
      setError('Add a city, or mark the event as online.')
      return
    }

    setSubmitting(true)
    try {
      // Convex file upload is three steps: ask for a one-time URL, POST the
      // bytes straight to it, then store the returned id on the event.
      let imageId
      if (file) {
        const uploadUrl = await generateUploadUrl({})
        const response = await fetch(uploadUrl, {
          method: 'POST',
          headers: { 'Content-Type': file.type },
          body: file,
        })
        if (!response.ok) throw new Error('upload failed')
        const uploaded = await response.json()
        imageId = uploaded.storageId
      }

      const eventId = await createEvent({
        imageId,
        title: form.title,
        description: form.description,
        startsAt,
        city: form.city,
        location: form.location,
        category: form.category,
        online: form.online,
        price: form.price,
        emoji: form.emoji,
        img: form.img || undefined,
      })
      // Published — clear the draft so the form is blank next time.
      setLastCreated(eventId)
      resetDraft()
      clearFile()
      showNotice('Your event is live.')
      // Straight to the new event's page — the payoff for filling in the form.
      navigate(`/events/${eventId}`)
    } catch (err) {
      setError(
        String(err?.message).includes('upload')
          ? 'The image could not be uploaded. Try a smaller file, or skip the image.'
          : 'Could not create the event. Please check the fields and try again.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <div className="form-page">
        <h1 className="detail-title">Create an event</h1>
        <p className="block-sub">
          Fill this in and your event goes live immediately — it appears on the home
          page, in search, and on your city&apos;s page.
        </p>

        <form className="event-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">Event title</span>
            <input
              className="auth-input"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Sunday morning coffee walk"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Description</span>
            <textarea
              className="auth-input auth-textarea"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="What will you do, who is it for, what should people bring?"
              rows={5}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Starts</span>
              <input
                className="auth-input"
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => update('startsAt', e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span className="field-label">Category</span>
              <select
                className="auth-input"
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="field-check">
            <input
              type="checkbox"
              checked={form.online}
              onChange={(e) => update('online', e.target.checked)}
            />
            <span>This is an online event</span>
          </label>

          {!form.online && (
            <div className="field-row">
              <label className="field">
                <span className="field-label">City</span>
                <input
                  className="auth-input"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  placeholder="Minneapolis, MN"
                />
              </label>
              <label className="field">
                <span className="field-label">Venue or address</span>
                <input
                  className="auth-input"
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  placeholder="Lake Harriet bandshell"
                />
              </label>
            </div>
          )}

          <div className="field-row">
            <label className="field">
              <span className="field-label">Price</span>
              <input
                className="auth-input"
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                placeholder="Free"
              />
            </label>
            <label className="field field--narrow">
              <span className="field-label">Emoji</span>
              <input
                className="auth-input"
                value={form.emoji}
                onChange={(e) => update('emoji', e.target.value)}
                maxLength={4}
              />
            </label>
          </div>

          <div className="field">
            <span className="field-label">
              Event image <span className="field-hint">(optional)</span>
            </span>

            <div className="upload-row">
              <div className="upload-preview" style={{ background: '#f3f3f5' }}>
                {preview ? (
                  <img src={preview} alt="Event preview" className="upload-preview-img" />
                ) : (
                  <span className="upload-preview-emoji">{form.emoji || '🖼️'}</span>
                )}
              </div>

              <div className="upload-controls">
                <input
                  ref={fileInputRef}
                  id="event-image"
                  className="upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <label htmlFor="event-image" className="btn btn-outline">
                  {file ? 'Choose a different image' : 'Upload an image'}
                </label>
                {file && (
                  <>
                    <p className="upload-filename">
                      {file.name} · {(file.size / 1024).toFixed(0)} KB
                    </p>
                    <button type="button" className="btn-danger-link" onClick={clearFile}>
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>

            <label className="field upload-url">
              <span className="field-hint">…or paste a photo URL instead</span>
              <input
                className="auth-input"
                value={form.img}
                onChange={(e) => update('img', e.target.value)}
                placeholder="https://images.unsplash.com/photo-…"
                disabled={Boolean(file)}
              />
            </label>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <div className="form-actions">
            <button className="btn btn-dark btn-lg" type="submit" disabled={submitting}>
              {submitting ? 'Publishing…' : 'Publish event'}
            </button>
            <Link to="/" className="btn btn-outline">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
