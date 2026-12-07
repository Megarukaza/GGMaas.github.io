import type { FormEventHandler } from 'react'
import type { ProjectFormValues } from './adminTypes'

type Props = {
  value: ProjectFormValues
  editing: boolean
  saving: boolean
  status: string
  statusIsError: boolean
  onChange: (field: keyof ProjectFormValues, value: string) => void
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
}

export default function ProjectEditorForm({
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
      <h3>{editing ? 'Edit project' : 'Add project'}</h3>
      <label htmlFor="project-name">Name</label>
      <input
        id="project-name"
        name="name"
        required
        value={value.name}
        onChange={(event) => onChange('name', event.target.value)}
      />
      <label htmlFor="project-description">Description</label>
      <textarea
        id="project-description"
        name="description"
        rows={3}
        value={value.description}
        onChange={(event) => onChange('description', event.target.value)}
      />
      <label htmlFor="project-image">Image filename</label>
      <input
        id="project-image"
        name="img"
        value={value.img}
        onChange={(event) => onChange('img', event.target.value)}
      />
      <label htmlFor="project-link">Link</label>
      <input
        id="project-link"
        name="link"
        type="url"
        value={value.link}
        onChange={(event) => onChange('link', event.target.value)}
      />
      <label htmlFor="project-year">Year</label>
      <input
        id="project-year"
        name="year"
        type="number"
        min="1900"
        max="2200"
        step="1"
        required
        value={value.year}
        onChange={(event) => onChange('year', event.target.value)}
      />
      <div className="content-form-actions">
        <button className="account-primary-btn" type="submit" disabled={saving}>
          Save project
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
