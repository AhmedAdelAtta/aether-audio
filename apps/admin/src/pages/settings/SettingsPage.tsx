import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { AlertCircle, Check, Globe, LoaderCircle, RotateCcw, Save, Settings2 } from 'lucide-react'

import type { StorefrontSettings, StorefrontSettingsFields } from '@aether/shared'

import { useAuth } from '@/features/auth/hooks/useAuth'
import { apiRequest } from '@/services/api'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const SETTINGS_KEY = ['admin', 'storefront', 'settings'] as const

interface SettingsFieldProps {
  label: string
  description: string
  value: string
  maxLength: number
  multiline?: boolean
  required?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}

function SettingsField({
  label,
  description,
  value,
  maxLength,
  multiline = false,
  required = false,
  disabled = false,
  onChange,
}: SettingsFieldProps) {
  return (
    <label className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">
          {label}
          {required && <span className="ml-1 text-destructive">*</span>}
        </span>

        <span className="text-xs text-muted-foreground">
          {value.length}/{maxLength}
        </span>
      </div>

      {multiline ? (
        <textarea
          className="min-h-24 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm"
          value={value}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          value={value}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      )}

      <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
    </label>
  )
}

function getFields(settings: StorefrontSettings): StorefrontSettingsFields {
  return {
    brandName: settings.brandName,
    brandTagline: settings.brandTagline,
    seoTitle: settings.seoTitle,
    seoDescription: settings.seoDescription,
    footerText: settings.footerText,
  }
}

interface SettingsEditorProps {
  settings: StorefrontSettings
}

function SettingsEditor({ settings }: SettingsEditorProps) {
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const canWrite = session?.administrator.permissions.includes('settings:write') ?? false

  const [draft, setDraft] = useState<StorefrontSettingsFields>(() => getFields(settings))

  const [saved, setSaved] = useState(false)

  const [error, setError] = useState('')

  const original = getFields(settings)

  const isDirty = (Object.keys(original) as Array<keyof StorefrontSettingsFields>).some(
    (key) => draft[key] !== original[key],
  )

  const mutation = useMutation({
    mutationFn: (values: StorefrontSettingsFields) =>
      apiRequest<StorefrontSettings>('/admin/storefront/settings', {
        method: 'PATCH',
        headers: {
          'X-CSRF-Token': session?.csrfToken ?? '',
        },
        body: JSON.stringify(values),
      }),

    onSuccess: (data) => {
      queryClient.setQueryData(SETTINGS_KEY, data)

      setDraft(getFields(data))
      setError('')
      setSaved(true)
    },

    onError: (failure) => {
      setSaved(false)

      setError(failure instanceof Error ? failure.message : 'Unable to save settings.')
    },
  })

  function updateField(field: keyof StorefrontSettingsFields, value: string) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }))

    setSaved(false)
    setError('')
  }

  function saveSettings() {
    if (!canWrite || !isDirty || mutation.isPending) {
      return
    }

    const values = {
      brandName: draft.brandName.trim(),
      brandTagline: draft.brandTagline.trim(),
      seoTitle: draft.seoTitle.trim(),
      seoDescription: draft.seoDescription.trim(),
      footerText: draft.footerText.trim(),
    }

    if (!values.brandName || !values.seoTitle || !values.seoDescription) {
      setError('Brand name, SEO title and SEO description are required.')

      return
    }

    mutation.mutate(values)
  }

  function discardChanges() {
    if (!window.confirm('Discard all unsaved settings changes?')) {
      return
    }

    setDraft(getFields(settings))
    setError('')
    setSaved(false)
  }

  const disabled = !canWrite || mutation.isPending

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault()
        saveSettings()
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your storefront identity, metadata and footer content.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || disabled}
            onClick={discardChanges}
          >
            <RotateCcw className="size-4" />
            Discard
          </Button>

          <Button type="submit" disabled={!isDirty || disabled}>
            {mutation.isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}

            {mutation.isPending ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </div>

      {!canWrite && (
        <div className="rounded-lg border bg-muted p-4 text-sm">
          You have read-only access to storefront settings.
        </div>
      )}

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-600"
        >
          <Check className="size-4" />
          Settings saved successfully.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      <Card>
        <CardContent className="space-y-6 p-6">
          <div className="flex items-start gap-3">
            <Settings2 className="mt-1 size-5 text-muted-foreground" />

            <div>
              <h2 className="font-semibold">Brand identity</h2>

              <p className="mt-1 text-sm text-muted-foreground">General storefront information.</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <SettingsField
              label="Brand name"
              description="Used in storefront brand identification and copyright information."
              value={draft.brandName}
              maxLength={120}
              required
              disabled={disabled}
              onChange={(value) => updateField('brandName', value)}
            />

            <SettingsField
              label="Brand tagline"
              description="Displayed beneath the storefront footer logo."
              value={draft.brandTagline}
              maxLength={255}
              disabled={disabled}
              onChange={(value) => updateField('brandTagline', value)}
            />
          </div>

          <SettingsField
            label="Footer text"
            description="Additional information or disclaimer displayed at the bottom of the storefront."
            value={draft.footerText}
            maxLength={500}
            multiline
            disabled={disabled}
            onChange={(value) => updateField('footerText', value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-6 p-6">
          <div className="flex items-start gap-3">
            <Globe className="mt-1 size-5 text-muted-foreground" />

            <div>
              <h2 className="font-semibold">Search engine metadata</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Default storefront title and description.
              </p>
            </div>
          </div>

          <SettingsField
            label="SEO title"
            description="Keep the title concise. Around 50–60 characters is a useful guideline."
            value={draft.seoTitle}
            maxLength={160}
            required
            disabled={disabled}
            onChange={(value) => updateField('seoTitle', value)}
          />

          <SettingsField
            label="SEO description"
            description="Summarize the storefront. Around 150–160 characters is a useful guideline."
            value={draft.seoDescription}
            maxLength={500}
            multiline
            required
            disabled={disabled}
            onChange={(value) => updateField('seoDescription', value)}
          />

          <div className="space-y-3">
            <h3 className="text-sm font-medium">Search appearance preview</h3>

            <div className="space-y-2 rounded-lg border bg-background p-5">
              <div className="flex items-center gap-2">
                <div className="grid size-8 shrink-0 place-items-center rounded-full bg-muted">
                  <Globe className="size-4" />
                </div>

                <div>
                  <p className="text-sm">{draft.brandName || 'Your brand'}</p>

                  <p className="text-xs text-muted-foreground">Storefront</p>
                </div>
              </div>

              <p className="break-words text-lg font-medium text-blue-600 dark:text-blue-400">
                {draft.seoTitle || 'Your page title'}
              </p>

              <p className="break-words text-sm leading-relaxed text-muted-foreground">
                {draft.seoDescription || 'Your page description will appear here.'}
              </p>
            </div>

            <p className="text-xs text-muted-foreground">
              Illustrative preview only. Search engines may rewrite or truncate titles and
              descriptions.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Last updated: {new Date(settings.updatedAt).toLocaleString()}</span>

        {isDirty && <span className="text-amber-600">You have unsaved changes.</span>}
      </div>
    </form>
  )
}

export function SettingsPage() {
  const query = useQuery({
    queryKey: SETTINGS_KEY,

    queryFn: ({ signal }) =>
      apiRequest<StorefrontSettings>('/admin/storefront/settings', { signal }),
  })

  if (query.isPending) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground"
      >
        <LoaderCircle className="size-5 animate-spin" />
        Loading settings...
      </div>
    )
  }

  if (query.isError || !query.data) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <h1 className="text-xl font-semibold">Settings unavailable</h1>

          <p className="text-sm text-muted-foreground">
            {query.error instanceof Error
              ? query.error.message
              : 'Unable to load storefront settings.'}
          </p>

          <Button variant="outline" onClick={() => query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return <SettingsEditor settings={query.data} />
}
