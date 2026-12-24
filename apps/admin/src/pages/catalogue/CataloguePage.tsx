import { useState } from 'react'
import type { FormEvent } from 'react'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { Plus, Pencil, Search, LoaderCircle } from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

import { Card, CardContent } from '@/components/ui/card'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

import { PageHeader } from '@/components/shared/PageHeader'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { apiRequest } from '@/services/api'

type CatalogueKind = 'categories' | 'finishes' | 'materials'

interface CatalogueItem {
  id: string
  name: string
  slug: string
  description: string | null
  isActive: boolean
  sortOrder: number
  hexColor?: string
}

interface CatalogueForm {
  name: string
  slug: string
  description: string
  isActive: boolean
  sortOrder: number
  hexColor: string
}

const config = {
  categories: {
    title: 'Categories',
    singular: 'category',
    description: 'Manage product categories.',
  },
  finishes: {
    title: 'Finishes',
    singular: 'finish',
    description: 'Manage product colours and finishes.',
  },
  materials: {
    title: 'Materials',
    singular: 'material',
    description: 'Manage product materials.',
  },
}

const emptyForm: CatalogueForm = {
  name: '',
  slug: '',
  description: '',
  isActive: true,
  sortOrder: 0,
  hexColor: '#202124',
}

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function CataloguePage({ kind }: { kind: CatalogueKind }) {
  const queryClient = useQueryClient()
  const { session } = useAuth()

  const page = config[kind]
  const isFinish = kind === 'finishes'
  const maxLength = isFinish ? 100 : 120

  const canWrite = session?.administrator.permissions.includes('catalogue:write') ?? false

  const [search, setSearch] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)

  const [editingItem, setEditingItem] = useState<CatalogueItem | null>(null)

  const [form, setForm] = useState<CatalogueForm>(emptyForm)

  const queryKey = ['admin', 'catalogue', kind]

  const itemsQuery = useQuery({
    queryKey,

    queryFn: ({ signal }) => apiRequest<CatalogueItem[]>(`/admin/catalogue/${kind}`, { signal }),
  })

  const items = itemsQuery.data ?? []

  const filteredItems = items.filter((item) => {
    const term = search.trim().toLowerCase()

    return item.name.toLowerCase().includes(term) || item.slug.toLowerCase().includes(term)
  })

  const saveItem = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: CatalogueForm }) => {
      if (!session) {
        throw new Error('Session unavailable.')
      }

      const payload = {
        name: data.name,
        slug: data.slug,
        description: data.description,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
        ...(isFinish ? { hexColor: data.hexColor } : {}),
      }

      return apiRequest<CatalogueItem>(
        id ? `/admin/catalogue/${kind}/${id}` : `/admin/catalogue/${kind}`,
        {
          method: id ? 'PUT' : 'POST',
          headers: {
            'X-CSRF-Token': session.csrfToken,
          },
          body: JSON.stringify(payload),
        },
      )
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey,
        }),

        queryClient.invalidateQueries({
          queryKey: ['admin', 'products'],
        }),
      ])

      toast.success(editingItem ? 'Changes saved.' : 'Item created.')

      setEditorOpen(false)
    },

    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to save item.')
    },
  })

  function updateField<K extends keyof CatalogueForm>(key: K, value: CatalogueForm[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function openCreate() {
    saveItem.reset()
    setEditingItem(null)

    setForm({
      ...emptyForm,
      sortOrder: Math.max(0, ...items.map((item) => item.sortOrder)) + 1,
    })

    setEditorOpen(true)
  }

  function openEdit(item: CatalogueItem) {
    saveItem.reset()
    setEditingItem(item)

    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description ?? '',
      isActive: item.isActive,
      sortOrder: item.sortOrder,
      hexColor: item.hexColor ?? '#202124',
    })

    setEditorOpen(true)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    saveItem.mutate({
      id: editingItem?.id,
      data: form,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={page.title}
        description={page.description}
        actions={
          canWrite ? (
            <Button onClick={openCreate} disabled={!itemsQuery.isSuccess}>
              <Plus className="size-4" />
              Add {page.singular}
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label={`Search ${kind}`}
              placeholder={`Search ${kind}...`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>

          {itemsQuery.isPending ? (
            <div className="flex justify-center py-16">
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : itemsQuery.isError ? (
            <div className="space-y-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">Unable to load {kind}.</p>

              <Button variant="outline" onClick={() => void itemsQuery.refetch()}>
                Try again
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">No {kind} found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>

                  {isFinish && <TableHead>Colour</TableHead>}

                  <TableHead>Description</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>

                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium">{item.name}</p>

                      <p className="text-xs text-muted-foreground">{item.slug}</p>
                    </TableCell>

                    {isFinish && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span
                            className="size-6 shrink-0 rounded-full border"
                            style={{
                              backgroundColor: item.hexColor,
                            }}
                          />

                          <span className="font-mono text-xs">{item.hexColor}</span>
                        </div>
                      </TableCell>
                    )}

                    <TableCell>
                      <p className="max-w-xs truncate text-sm text-muted-foreground">
                        {item.description || '—'}
                      </p>
                    </TableCell>

                    <TableCell>{item.sortOrder}</TableCell>

                    <TableCell>
                      <Badge variant={item.isActive ? 'default' : 'secondary'}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      {canWrite && (
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                          <Pencil className="size-4" />
                          Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {itemsQuery.isSuccess && (
            <p className="text-xs text-muted-foreground">
              Showing {filteredItems.length} of {items.length} {kind}
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={editorOpen}
        onOpenChange={(open) => {
          if (!saveItem.isPending) {
            setEditorOpen(open)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit' : 'Add'} {page.singular}
            </DialogTitle>

            <DialogDescription>Manage the information for this {page.singular}.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={saveItem.isPending} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="catalogue-name">Name</Label>

                <Input
                  id="catalogue-name"
                  value={form.name}
                  maxLength={maxLength}
                  required
                  onChange={(event) => {
                    const name = event.target.value

                    setForm((current) => ({
                      ...current,
                      name,
                      slug: editingItem ? current.slug : createSlug(name),
                    }))
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="catalogue-slug">Slug</Label>

                <Input
                  id="catalogue-slug"
                  value={form.slug}
                  maxLength={maxLength}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                  onChange={(event) => updateField('slug', event.target.value)}
                />
              </div>

              {isFinish && (
                <div className="space-y-2">
                  <Label htmlFor="catalogue-colour">Finish colour</Label>

                  <div className="flex items-center gap-3">
                    <input
                      id="catalogue-colour"
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(form.hexColor) ? form.hexColor : '#202124'}
                      onChange={(event) => updateField('hexColor', event.target.value)}
                      className="h-10 w-14 cursor-pointer rounded-md border bg-background p-1"
                    />

                    <Input
                      aria-label="Hex colour"
                      value={form.hexColor}
                      maxLength={7}
                      pattern="#[0-9a-fA-F]{6}"
                      required
                      onChange={(event) => updateField('hexColor', event.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="catalogue-description">Description</Label>

                <textarea
                  id="catalogue-description"
                  rows={4}
                  maxLength={5000}
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="catalogue-order">Sort order</Label>

                <Input
                  id="catalogue-order"
                  type="number"
                  min={0}
                  max={100000}
                  step={1}
                  required
                  value={form.sortOrder}
                  onChange={(event) => updateField('sortOrder', Number(event.target.value))}
                />
              </div>

              <div className="space-y-2 rounded-lg border p-4">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => updateField('isActive', event.target.checked)}
                    className="size-4 accent-[#c5f547]"
                  />
                  Active
                </label>

                <p className="text-xs text-muted-foreground">
                  Inactive items are excluded from the public catalogue.
                </p>
              </div>
            </fieldset>

            {saveItem.isError && (
              <p role="alert" className="text-sm text-destructive">
                {saveItem.error instanceof Error ? saveItem.error.message : 'Unable to save item.'}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={saveItem.isPending}
                onClick={() => setEditorOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={saveItem.isPending}>
                {saveItem.isPending && <LoaderCircle className="size-4 animate-spin" />}

                {saveItem.isPending
                  ? 'Saving...'
                  : editingItem
                    ? 'Save changes'
                    : `Create ${page.singular}`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
