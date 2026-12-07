import type { FormEventHandler } from 'react'
import type { BlogpostFormValues } from './adminTypes'

type Props = {
  value: BlogpostFormValues
  editing: boolean
  saving: boolean
  status: string
  statusIsError: boolean
  onChange: (field: keyof BlogpostFormValues, value: string) => void
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
}

export default function BlogpostEditorForm({
  value,
  editing,
  saving,
  status,
  statusIsError,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  return (
    <form className="content-form" onSubmit={onSubmit}>
      <h3>{editing ? 'Edit blogpost' : 'Add blogpost'}</h3>
      <label htmlFor="blogpost-title">Title</label>
      <input
        id="blogpost-title"
        name="title"
        required
        value={value.title}
        onChange={(event) => onChange('title', event.target.value)}
      />
      <label htmlFor="blogpost-description">Description</label>
      <textarea
        id="blogpost-description"
        name="description"
        rows={4}
        required
        value={value.description}
        onChange={(event) => onChange('description', event.target.value)}
      />
      <div className="content-form-actions">
        <button className="account-primary-btn" type="submit" disabled={saving}>
          Save blogpost
        </button>
        {editing && (
          <button className="account-secondary-btn" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <p className={`content-status${statusIsError ? ' is-error' : ''}`} role="status">
        {status}
      </p>
    </form>
  )
}
