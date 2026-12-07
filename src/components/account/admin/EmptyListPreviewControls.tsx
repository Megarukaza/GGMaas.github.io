import type { ContentKind } from '../../../types'

type Props = {
  emptyPreviews: Record<ContentKind, boolean>
  onEmptyPreviewChange: (kind: ContentKind, enabled: boolean) => void
}

export default function EmptyListPreviewControls({
  emptyPreviews,
  onEmptyPreviewChange,
}: Props) {
  return (
    <section className="empty-preview-controls" aria-labelledby="empty-preview-heading">
      <h3 id="empty-preview-heading">Preview empty lists</h3>
      <p>These previews only hide items in this app. They do not change the database.</p>
      <div className="content-form-actions">
        <button
          type="button"
          className="account-secondary-btn"
          aria-pressed={emptyPreviews.projects}
          onClick={() => onEmptyPreviewChange('projects', !emptyPreviews.projects)}
        >
          {emptyPreviews.projects ? 'Restore projects list' : 'Preview empty projects list'}
        </button>
        <button
          type="button"
          className="account-secondary-btn"
          aria-pressed={emptyPreviews.blogposts}
          onClick={() => onEmptyPreviewChange('blogposts', !emptyPreviews.blogposts)}
        >
          {emptyPreviews.blogposts ? 'Restore blog list' : 'Preview empty blog list'}
        </button>
      </div>
      <p className="content-status" role="status" aria-live="polite">
        {emptyPreviews.projects || emptyPreviews.blogposts
          ? 'Empty-list preview is active. Turn it off to show the actual list again.'
          : 'Preview is off. Your saved content is unchanged.'}
      </p>
    </section>
  )
}
