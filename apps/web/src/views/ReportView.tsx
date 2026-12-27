import { useState, type ChangeEvent, type FormEvent } from 'react'
import { IconCheck } from '../components/icons'
import { Card, ErrorNote, SectionHeader, btnAccentCls, inputCls, labelCls, linkCls } from '../components/ui'
import { api } from '../lib/api'
import { CATEGORY_ORDER, requestCode } from '../lib/format'
import { RequestCategorySchema, type RequestCategory, type ServiceRequest } from '../types'
import { useLocale, useT } from '../i18n'
import { m } from './ReportView.i18n'

// Same limits the request-photos bucket enforces (supabase/migrations, 5 MB,
// JPEG/PNG/WebP). Checked here so the user gets instant feedback; the bucket is
// the real gate, since the browser uploads to Storage directly.
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_DESCRIPTION = 2000
const MAX_LOCATION = 200

// Client-side validation problems are stored as keys so they follow a language switch.
type Invalid = Extract<keyof (typeof m)['ru'], 'photoType' | 'photoSize' | 'fileEmpty' | 'needCategory' | 'needDescription'>

function photoProblem(file: File): Invalid | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'photoType'
  if (file.size > MAX_PHOTO_BYTES) return 'photoSize'
  if (file.size === 0) return 'fileEmpty'
  return null
}

type Outcome =
  | { kind: 'done'; request: ServiceRequest }
  // The request exists, only the photo failed: offer a retry instead of a duplicate.
  | { kind: 'photo-failed'; request: ServiceRequest; photo: File; error: unknown }

// all of the reports
export function ReportView({ onOpenRequest }: { onOpenRequest: (id: string) => void }) {
  const [category, setCategory] = useState<RequestCategory | ''>('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const t = useT(m)
  const { categoryLabel } = useLocale()
  const [invalid, setInvalid] = useState<Invalid | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  function pickPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    e.target.value = '' // allow re-picking the same file after removing it
    if (file) {
      const problem = photoProblem(file)
      if (problem) { setInvalid(problem); return }
    }
    setInvalid(null)
    setError(null)
    setPhoto(file)
  }

  async function uploadPhoto(request: ServiceRequest, file: File) {
    try {
      setOutcome({ kind: 'done', request: await api.uploadRequestPhoto(request.id, file) })
    } catch (err) {
      setOutcome({ kind: 'photo-failed', request, photo: file, error: err })
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const desc = description.trim()
    if (!category) { setInvalid('needCategory'); return }
    if (!desc) { setInvalid('needDescription'); return }
    setBusy(true)
    setInvalid(null)
    setError(null)
    try {
      const created = await api.createRequest({ category, description: desc, location: location.trim() || null })
      if (photo) await uploadPhoto(created, photo)
      else setOutcome({ kind: 'done', request: created })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function retryPhoto(o: Extract<Outcome, { kind: 'photo-failed' }>) {
    setBusy(true)
    await uploadPhoto(o.request, o.photo)
    setBusy(false)
  }

  function reset() {
    setCategory('')
    setDescription('')
    setLocation('')
    setPhoto(null)
    setInvalid(null)
    setError(null)
    setOutcome(null)
  }

  if (outcome) {
    const code = requestCode(outcome.request.number)
    return (
      <div className="view-enter">
        <SectionHeader title={t('submittedTitle')} />
        <Card className="p-8 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 mx-auto mb-4 grid place-items-center rounded-full bg-secondary text-primary shadow-inset ring-1 ring-primary/10" aria-hidden="true">
            <IconCheck width={24} height={24} />
          </div>
          <h2 className="text-lg font-bold text-primary mb-2 break-words">{t('registered', { code })}</h2>
          {outcome.kind === 'photo-failed' ? (
            <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-6 text-left">
              <div className="text-xs font-semibold text-amber-800 mb-1">{t('photoFailed')}</div>
              <ErrorNote error={outcome.error} overrides={{ 413: t('photoSize') }} />
              <button onClick={() => retryPhoto(outcome)} disabled={busy}
                className="mt-2 text-xs bg-amber-200 hover:bg-amber-300 disabled:opacity-60 text-amber-900 px-3 py-1.5 rounded-md font-medium transition-[background-color,scale] duration-150 active:scale-[0.97]">
                {busy ? t('uploading') : t('retryPhoto')}
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mb-6">{t('doneText')}</p>
          )}
          <div className="flex flex-wrap gap-2 justify-center">
            {/* Locked while a photo retry is in flight: its result would replace whatever screen came next. */}
            <button onClick={() => onOpenRequest(outcome.request.id)} disabled={busy}
              className="border border-primary text-primary px-5 py-2.5 rounded-md text-sm font-medium shadow-thumb hover:bg-background disabled:opacity-60 transition-[background-color,color,border-color,scale] duration-150 active:scale-[0.97]">
              {t('openRequest')}
            </button>
            <button onClick={reset} disabled={busy}
              className="bg-primary text-primary-foreground px-5 py-2.5 rounded-md text-sm font-semibold shadow-thumb hover:bg-primary-hover hover:shadow-card disabled:opacity-60 transition-[background-color,box-shadow,scale] duration-150 active:scale-[0.97]">
              {t('submitAnother')}
            </button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <SectionHeader title={t('title')} sub={t('sub')} />
      <div className="max-w-2xl">
        <Card className="p-5 sm:p-7">
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div>
                <label htmlFor="category" className={labelCls}>{t('category')}</label>
                <select
                  id="category"
                  className={inputCls}
                  value={category}
                  onChange={e => {
                    const parsed = RequestCategorySchema.safeParse(e.target.value)
                    setCategory(parsed.success ? parsed.data : '')
                  }}
                >
                  <option value="">{t('chooseCategory')}</option>
                  {CATEGORY_ORDER.map(c => (
                    <option key={c} value={c}>{categoryLabel(c)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="location" className={labelCls}>{t('location')}</label>
                <input
                  id="location"
                  className={inputCls}
                  placeholder={t('locationPlaceholder')}
                  maxLength={MAX_LOCATION}
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className={labelCls}>{t('description')}</label>
              <textarea
                id="description"
                className={`${inputCls} resize-none h-28`}
                placeholder={t('descriptionPlaceholder')}
                maxLength={MAX_DESCRIPTION}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            <div>
              <span className={labelCls}>{t('photoOptional')}</span>
              <label
                className={`block border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${
                  photo ? 'border-primary bg-secondary' : 'border-border hover:border-primary'
                }`}
              >
                <input type="file" accept={PHOTO_TYPES.join(',')} className="sr-only" onChange={pickPhoto} />
                {photo
                  ? <span className="inline-flex items-center gap-1.5 text-sm text-primary font-medium break-all"><IconCheck width={16} height={16} className="shrink-0" />{t('photoAttached', { name: photo.name })}</span>
                  : <span className="text-sm text-muted-foreground">{t('attachPhoto')}</span>
                }
              </label>
              {photo && (
                <button type="button" onClick={() => setPhoto(null)} className={`mt-2 text-xs ${linkCls}`}>
                  {t('removePhoto')}
                </button>
              )}
            </div>

            {invalid !== null && <p className="text-red-700 text-xs" role="alert">{t(invalid)}</p>}
            {invalid === null && error !== null && <ErrorNote error={error} />}

            <div className="flex pt-1">
              <button
                type="submit"
                disabled={busy}
                className={`${btnAccentCls} w-full sm:w-auto sm:ml-auto sm:px-8`}
              >
                {busy ? t('sending') : t('send')}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
