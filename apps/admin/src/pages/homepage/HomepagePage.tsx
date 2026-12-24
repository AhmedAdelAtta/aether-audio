import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Check, ImageOff, LoaderCircle, RotateCcw, Save, Upload } from 'lucide-react'

import type {
  HomepageContent,
  HomepageImageField,
  HomepageImageUploadResponse,
  UpdateHomepageContentRequest,
} from '@aether/shared'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

import { useAuth } from '@/features/auth/hooks/useAuth'
import { apiRequest } from '@/services/api'

import {
  homepageSections,
  type HomepageTextField,
  type TextFieldDefinition,
} from './homepage-fields'

interface ProductOption {
  id: string
  name: string
  status: string
}

const homepageQueryKey = ['admin', 'storefront', 'homepage']

const optionalFields = new Set<HomepageTextField>([
  'heroEyebrow',
  'heroPrimaryCta',
  'immersionCta',
  'heroHeadlineLine2',
  'heroHeadlineLine3',
  'listeningHighlight',
  'studioHighlight',
  'closingHighlight',
])

function resolveAssetUrl(url: string): string {
  if (!url) return ''

  return new URL(url, import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').href
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function TextField({
  field,
  value,
  onChange,
  disabled,
}: {
  field: TextFieldDefinition
  value: string
  onChange: (value: string) => void
  disabled: boolean
}) {
  const optional = optionalFields.has(field.key)

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium">{field.label}</span>

      {field.multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          required={!optional}
          disabled={disabled}
          rows={4}
          className="min-h-28 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
        />
      ) : (
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          required={!optional}
          disabled={disabled}
        />
      )}

      <span className="text-right text-xs text-muted-foreground">
        {value.length}/{field.maxLength}
      </span>
    </label>
  )
}

function ImageEditor({
  label,
  url,
  uploading,
  disabled,
  onUpload,
}: {
  label: string
  url: string
  uploading: boolean
  disabled: boolean
  onUpload: (file: File) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-medium">{label}</h3>

        <p className="mt-1 text-xs text-muted-foreground">PNG, JPEG or WebP. Maximum 10 MB.</p>
      </div>

      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border bg-muted">
        {url ? (
          <img
            key={url}
            src={resolveAssetUrl(url)}
            alt={label}
            className="h-full w-full object-contain"
          />
        ) : (
          <ImageOff size={40} strokeWidth={1} className="text-muted-foreground" />
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <LoaderCircle className="animate-spin text-white" size={28} />
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0]

          if (file) {
            onUpload(file)
          }

          event.target.value = ''
        }}
      />

      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? <LoaderCircle className="animate-spin" /> : <Upload />}

        {uploading ? 'Uploading...' : 'Replace image'}
      </Button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Image replacements are saved immediately. Text changes require Save changes.
      </p>
    </div>
  )
}

export function HomepagePage() {
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const [activeSection, setActiveSection] = useState('hero')

  const [changes, setChanges] = useState<UpdateHomepageContentRequest>({})

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const canWrite = session?.administrator.permissions.includes('storefront:write') ?? false

  const homepageQuery = useQuery({
    queryKey: homepageQueryKey,
    queryFn: () => apiRequest<HomepageContent>('/admin/storefront/homepage'),
  })

  const productsQuery = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () => apiRequest<{ products: ProductOption[] }>('/admin/products'),
  })

  const saveMutation = useMutation({
    mutationFn: (payload: UpdateHomepageContentRequest) =>
      apiRequest<HomepageContent>('/admin/storefront/homepage', {
        method: 'PATCH',
        headers: {
          'X-CSRF-Token': session?.csrfToken ?? '',
        },
        body: JSON.stringify(payload),
      }),

    onSuccess: (content) => {
      queryClient.setQueryData(homepageQueryKey, content)

      setChanges({})

      setFeedback({
        type: 'success',
        message: 'Homepage changes saved successfully.',
      })
    },

    onError: (error) => {
      setFeedback({
        type: 'error',
        message: errorMessage(error),
      })
    },
  })

  const uploadMutation = useMutation({
    mutationFn: ({ field, file }: { field: HomepageImageField; file: File }) => {
      const formData = new FormData()

      formData.append('file', file)

      return apiRequest<HomepageImageUploadResponse>(`/admin/storefront/homepage/images/${field}`, {
        method: 'POST',
        headers: {
          'X-CSRF-Token': session?.csrfToken ?? '',
        },
        body: formData,
      })
    },

    onSuccess: (result) => {
      queryClient.setQueryData<HomepageContent>(homepageQueryKey, (previous) =>
        previous
          ? {
              ...previous,
              [result.field]: result.url,
            }
          : previous,
      )

      void queryClient.invalidateQueries({
        queryKey: homepageQueryKey,
      })

      setFeedback({
        type: 'success',
        message: 'Homepage image updated successfully.',
      })
    },

    onError: (error) => {
      setFeedback({
        type: 'error',
        message: errorMessage(error),
      })
    },
  })

  const content = homepageQuery.data

  const isBusy = saveMutation.isPending || uploadMutation.isPending

  const isDirty = Object.keys(changes).length > 0

  const disabled = isBusy || !canWrite

  const section = homepageSections.find((item) => item.id === activeSection) ?? homepageSections[0]!

  function updateField<K extends keyof UpdateHomepageContentRequest>(
    key: K,
    value: UpdateHomepageContentRequest[K],
  ) {
    setFeedback(null)

    setChanges((previous) => {
      const next = {
        ...previous,
        [key]: value,
      }

      if (content && value === content[key]) {
        delete next[key]
      }

      return next
    })
  }

  function saveChanges() {
    if (!content || !isDirty || disabled) return

    for (const item of homepageSections) {
      for (const field of item.fields) {
        const value = changes[field.key] ?? content[field.key]

        if (!optionalFields.has(field.key) && !value.trim()) {
          setActiveSection(item.id)

          setFeedback({
            type: 'error',
            message: `${field.label} cannot be empty.`,
          })

          return
        }
      }
    }

    setFeedback(null)
    saveMutation.mutate(changes)
  }

  function discardChanges() {
    if (isDirty && !window.confirm('Discard all unsaved text changes?')) {
      return
    }

    setChanges({})
    setFeedback(null)
  }

  function uploadImage(field: HomepageImageField, file: File) {
    if (disabled) return

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFeedback({
        type: 'error',
        message: 'Select a PNG, JPEG or WebP image.',
      })

      return
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        message: 'Image size must not exceed 10 MB.',
      })

      return
    }

    if (!window.confirm('Replace this image immediately?')) {
      return
    }

    setFeedback(null)

    uploadMutation.mutate({
      field,
      file,
    })
  }

  if (homepageQuery.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-muted-foreground">
        <LoaderCircle className="animate-spin" />
        Loading homepage content...
      </div>
    )
  }

  if (homepageQuery.isError || !content) {
    return (
      <Card className="py-0">
        <CardContent className="flex flex-col items-start gap-4 p-6">
          <AlertCircle className="text-destructive" />

          <h2 className="font-semibold">Unable to load homepage</h2>

          <p className="text-sm text-muted-foreground">{errorMessage(homepageQuery.error)}</p>

          <Button variant="outline" onClick={() => void homepageQuery.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const draft = {
    ...content,
    ...changes,
  }

  const publishedProducts =
    productsQuery.data?.products.filter((product) => product.status === 'ACTIVE') ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Homepage</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage storefront content, imagery and the featured product experience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirty && <span className="mr-2 text-xs text-muted-foreground">Unsaved changes</span>}

          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || disabled}
            onClick={discardChanges}
          >
            <RotateCcw />
            Discard
          </Button>

          <Button type="button" disabled={!isDirty || disabled} onClick={saveChanges}>
            {saveMutation.isPending ? <LoaderCircle className="animate-spin" /> : <Save />}

            {saveMutation.isPending ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
          }`}
        >
          {feedback.type === 'error' ? <AlertCircle size={18} /> : <Check size={18} />}

          {feedback.message}
        </div>
      )}

      {!canWrite && (
        <p className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground">
          You have read-only access to homepage content.
        </p>
      )}

      <div className="flex gap-2 overflow-x-auto border-b pb-3" aria-label="Homepage sections">
        {homepageSections.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={activeSection === item.id ? 'default' : 'ghost'}
            aria-pressed={activeSection === item.id}
            onClick={() => setActiveSection(item.id)}
            className="shrink-0"
          >
            {item.label}
          </Button>
        ))}
      </div>

      <Card className="py-0">
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="border-b pb-5">
            <h2 className="text-lg font-semibold">{section.label}</h2>

            <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
          </div>

          <div
            className={
              section.image
                ? 'grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]'
                : 'max-w-3xl'
            }
          >
            <div className="min-w-0 space-y-5">
              {section.id === 'hero' && (
                <div className="space-y-2">
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-medium">Flagship product</span>

                    <select
                      value={draft.flagshipProductId ?? ''}
                      disabled={disabled || productsQuery.isPending || productsQuery.isError}
                      onChange={(event) =>
                        updateField('flagshipProductId', event.target.value || null)
                      }
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      <option value="">No flagship product</option>

                      {draft.flagshipProductId &&
                        !publishedProducts.some(
                          (product) => product.id === draft.flagshipProductId,
                        ) && (
                          <option value={draft.flagshipProductId} disabled>
                            Current product (unavailable)
                          </option>
                        )}

                      {publishedProducts.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {productsQuery.isError ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-destructive">
                      Unable to load products.
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void productsQuery.refetch()}
                      >
                        Retry
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Product pricing, specifications and finishes are retrieved from the catalogue.
                    </p>
                  )}
                </div>
              )}

              {section.fields.map((field) => (
                <TextField
                  key={field.key}
                  field={field}
                  value={draft[field.key]}
                  disabled={disabled}
                  onChange={(value) => updateField(field.key, value)}
                />
              ))}
            </div>

            {section.image && (
              <div className="min-w-0">
                <ImageEditor
                  label={section.image.label}
                  url={content[section.image.key]}
                  uploading={
                    uploadMutation.isPending &&
                    uploadMutation.variables?.field === section.image.key
                  }
                  disabled={disabled}
                  onUpload={(file) => {
                    if (section.image) {
                      uploadImage(section.image.key, file)
                    }
                  }}
                />
              </div>
            )}
          </div>

          {section.id === 'performance' && (
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
              Performance specifications are managed through the selected product's specifications
              in Inventory.
            </div>
          )}

          {section.id === 'studio' && (
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
              Finishes, materials and 3D models are managed through the catalogue and 3D Assets
              pages.
            </div>
          )}

          {section.id === 'collection' && (
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
              To change which products appear here, manage their Featured status on the Products
              page.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Last updated: {new Date(content.updatedAt).toLocaleString()}</span>

        <span>Changes are published directly.</span>
      </div>
    </div>
  )
}
