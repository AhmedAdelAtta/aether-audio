import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { Upload, Pencil, Trash2, RefreshCw, Star, ImageIcon, LoaderCircle } from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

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
import { env } from '@/config/env'

interface Product {
  id: string
  name: string
  status: string
}

interface Finish {
  id: string
  name: string
  hexColor: string
}

interface MediaItem {
  id: string
  type: 'IMAGE' | 'VIDEO'
  url: string
  storageKey: string | null
  altText: string | null
  caption: string | null
  finishId: string | null
  finish: Finish | null
  isPrimary: boolean
  sortOrder: number
  fileSize: number | null
  width: number | null
  height: number | null
}

interface MediaResponse {
  product: {
    id: string
    name: string
    slug: string
  }
  media: MediaItem[]
  finishes: Finish[]
}

type Editor =
  | { kind: 'upload' }
  | { kind: 'edit'; item: MediaItem }
  | { kind: 'replace'; item: MediaItem }
  | null

const selectClass = 'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm'

const inputClass = 'h-10 w-full rounded-lg text-sm'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-sm font-medium leading-5">{label}</span>
      {children}
    </label>
  )
}

function assetUrl(url: string) {
  return new URL(url, env.apiUrl).href
}

function isStudio(item: MediaItem) {
  return item.storageKey?.startsWith('studio/') ?? false
}

function formatSize(bytes: number | null) {
  if (bytes == null) return ''

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function ImagePreview({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted/50">
      {failed ? (
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <ImageIcon className="size-8" />
          <span className="text-xs">Image unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

function UploadEditor({
  item,
  pending,
  onSave,
  onClose,
}: {
  item?: MediaItem
  pending: boolean
  onSave: (data: FormData) => void
  onClose: () => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file) return

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!file) {
      toast.error('Select an image first.')
      return
    }

    const form = new FormData(event.currentTarget)

    form.set('file', file)

    onSave(form)
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        {!item && (
          <Field label="Image purpose">
            <select name="purpose" className={selectClass} defaultValue="PRODUCT">
              <option value="PRODUCT">Product gallery</option>

              <option value="STUDIO">Studio configurator</option>
            </select>
          </Field>
        )}

        <Field label="Image file">
          <Input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="h-auto min-h-10 rounded-lg py-2"
            required
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null

              if (selected && selected.size > 10 * 1024 * 1024) {
                toast.error('Maximum image size is 10 MB.')

                event.target.value = ''
                setFile(null)
                setPreview('')
                return
              }

              setFile(selected)
              setPreview('')
            }}
          />
        </Field>

        <p className="text-xs text-muted-foreground">PNG, JPEG or WebP. Maximum 10 MB.</p>

        <div className="overflow-hidden rounded-xl border">
          {preview ? (
            <ImagePreview key={preview} src={preview} alt="Upload preview" />
          ) : item ? (
            <ImagePreview
              key={item.url}
              src={assetUrl(item.url)}
              alt={item.altText ?? 'Current image'}
            />
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center gap-3 bg-muted/20 text-muted-foreground">
              <ImageIcon className="size-9" />

              <p className="text-sm">Select an image to preview</p>
            </div>
          )}
        </div>

        {file && (
          <div className="rounded-lg border px-4 py-3">
            <p className="break-all text-sm font-medium">{file.name}</p>

            <p className="mt-1 text-xs text-muted-foreground">{formatSize(file.size)}</p>
          </div>
        )}
      </fieldset>

      <DialogFooter className="gap-2 border-t pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onClose}
          className="h-10 rounded-lg px-5"
        >
          Cancel
        </Button>

        <Button type="submit" disabled={pending || !file} className="h-10 rounded-lg px-5">
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}

          {pending ? 'Uploading...' : item ? 'Replace image' : 'Upload image'}
        </Button>
      </DialogFooter>
    </form>
  )
}

function MediaEditor({
  item,
  finishes,
  pending,
  onSave,
  onClose,
}: {
  item: MediaItem
  finishes: Finish[]
  pending: boolean
  onSave: (data: object) => void
  onClose: () => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    onSave({
      finishId: String(form.get('finishId') ?? '') || null,
      altText: String(form.get('altText') ?? '').trim() || null,
      caption: String(form.get('caption') ?? '').trim() || null,
      sortOrder: Number(form.get('sortOrder')),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        <div className="overflow-hidden rounded-xl border">
          <ImagePreview
            key={item.url}
            src={assetUrl(item.url)}
            alt={item.altText ?? 'Product image'}
          />
        </div>

        <Field label="Alternative text">
          <Input
            name="altText"
            defaultValue={item.altText ?? ''}
            maxLength={500}
            placeholder="Describe this product image"
            className={inputClass}
          />
        </Field>

        <Field label="Caption">
          <textarea
            name="caption"
            defaultValue={item.caption ?? ''}
            maxLength={1000}
            placeholder="Optional image caption"
            className="min-h-24 w-full rounded-lg border border-input bg-background p-3 text-sm"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Assigned finish">
            <select name="finishId" defaultValue={item.finishId ?? ''} className={selectClass}>
              <option value="">All finishes</option>

              {item.finish && !finishes.some((finish) => finish.id === item.finishId) && (
                <option value={item.finish.id}>{item.finish.name} (Inactive)</option>
              )}

              {finishes.map((finish) => (
                <option key={finish.id} value={finish.id}>
                  {finish.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Display order">
            <Input
              name="sortOrder"
              type="number"
              min={0}
              max={100000}
              step={1}
              required
              defaultValue={item.sortOrder}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      <DialogFooter className="gap-2 border-t pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onClose}
          className="h-10 rounded-lg px-5"
        >
          Cancel
        </Button>

        <Button type="submit" disabled={pending} className="h-10 rounded-lg px-5">
          {pending && <LoaderCircle className="size-4 animate-spin" />}

          {pending ? 'Saving...' : 'Save changes'}
        </Button>
      </DialogFooter>
    </form>
  )
}

function ProductMediaLibrary({ productId }: { productId: string }) {
  const queryClient = useQueryClient()
  const { session } = useAuth()

  const canWrite = session?.administrator.permissions.includes('media:write') ?? false

  const [editor, setEditor] = useState<Editor>(null)

  const [filter, setFilter] = useState('ALL')

  const queryKey = ['admin', 'product-media', productId]

  const endpoint = `/admin/products/${productId}/media`

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => apiRequest<MediaResponse>(endpoint, { signal }),
  })

  const mutation = useMutation({
    mutationFn: ({
      path = '',
      method,
      data,
    }: {
      path?: string
      method: 'POST' | 'PATCH' | 'DELETE'
      data?: FormData | object
    }) => {
      if (!session) {
        throw new Error('Session unavailable.')
      }

      return apiRequest(`${endpoint}${path}`, {
        method,
        headers: {
          'X-CSRF-Token': session.csrfToken,
        },
        ...(data
          ? {
              body: data instanceof FormData ? data : JSON.stringify(data),
            }
          : {}),
      })
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({
          queryKey: ['admin', 'products'],
        }),
      ])

      setEditor(null)
      toast.success('Media updated successfully.')
    },

    onError: (error) => {
      toast.error(error.message)
    },
  })

  function openEditor(value: Editor) {
    mutation.reset()
    setEditor(value)
  }

  if (query.isPending) {
    return (
      <Card className="py-0">
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 p-6">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />

          <p className="text-sm text-muted-foreground">Loading media...</p>
        </CardContent>
      </Card>
    )
  }

  if (query.isError) {
    return (
      <Card className="py-0">
        <CardContent className="space-y-4 p-6">
          <p>Unable to load product media.</p>

          <p className="text-sm text-muted-foreground">{query.error.message}</p>

          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { product, media, finishes } = query.data

  const images = media.filter((item) => item.type === 'IMAGE')

  const productImages = images.filter((item) => !isStudio(item))

  const studioImages = images.filter(isStudio)

  const visibleImages =
    filter === 'PRODUCT' ? productImages : filter === 'STUDIO' ? studioImages : images

  return (
    <div className="min-w-0 space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total images',
            value: images.length,
          },
          {
            label: 'Product images',
            value: productImages.length,
          },
          {
            label: 'Studio images',
            value: studioImages.length,
          },
        ].map((stat) => (
          <Card key={stat.label} className="py-0">
            <CardContent className="space-y-2 p-5 sm:p-6">
              <p className="text-sm text-muted-foreground">{stat.label}</p>

              <p className="font-display text-3xl font-semibold tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="min-w-0 py-0">
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {product.name} gallery
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage product and Studio photography.
              </p>
            </div>

            {canWrite && (
              <Button
                className="h-10 gap-2 rounded-lg px-4"
                disabled={mutation.isPending}
                onClick={() => openEditor({ kind: 'upload' })}
              >
                <Upload className="size-4" />
                Upload image
              </Button>
            )}
          </div>

          <div className="w-full max-w-xs">
            <Field label="Image type">
              <select
                className={selectClass}
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="ALL">All images</option>
                <option value="PRODUCT">Product images</option>
                <option value="STUDIO">Studio images</option>
              </select>
            </Field>
          </div>

          {visibleImages.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
              <ImageIcon className="size-10 text-muted-foreground" />

              <p className="font-medium">No images available</p>

              <p className="text-sm text-muted-foreground">
                Upload an image or change the selected filter.
              </p>

              {canWrite && (
                <Button
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={() => openEditor({ kind: 'upload' })}
                >
                  <Upload className="size-4" />
                  Upload image
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleImages.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-sm"
                >
                  <div className="relative">
                    <ImagePreview
                      key={item.url}
                      src={assetUrl(item.url)}
                      alt={item.altText ?? product.name}
                    />

                    {item.isPrimary && (
                      <Badge className="absolute left-3 top-3 gap-1.5">
                        <Star className="size-3 fill-current" />
                        Primary
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{isStudio(item) ? 'Studio' : 'Product'}</Badge>

                      {item.finish && (
                        <Badge variant="outline" className="gap-1.5">
                          <span
                            className="size-3 rounded-full border"
                            style={{
                              backgroundColor: item.finish.hexColor,
                            }}
                          />

                          {item.finish.name}
                        </Badge>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p
                        className="truncate text-sm font-medium"
                        title={item.altText ?? product.name}
                      >
                        {item.altText ?? product.name}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {[
                          item.width && item.height ? `${item.width} × ${item.height}` : '',
                          formatSize(item.fileSize),
                          `Order ${item.sortOrder}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>

                      {item.caption && (
                        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                          {item.caption}
                        </p>
                      )}
                    </div>

                    {canWrite && (
                      <div className="mt-auto space-y-3 border-t pt-3">
                        {!item.isPrimary && !isStudio(item) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full gap-2"
                            disabled={mutation.isPending}
                            onClick={() =>
                              mutation.mutate({
                                path: `/${item.id}`,
                                method: 'PATCH',
                                data: {
                                  isPrimary: true,
                                },
                              })
                            }
                          >
                            <Star className="size-3.5" />
                            Set as primary
                          </Button>
                        )}

                        <div className="flex items-center justify-between gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={mutation.isPending}
                            onClick={() =>
                              openEditor({
                                kind: 'edit',
                                item,
                              })
                            }
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={mutation.isPending}
                            onClick={() =>
                              openEditor({
                                kind: 'replace',
                                item,
                              })
                            }
                          >
                            <RefreshCw className="size-3.5" />
                            Replace
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete image"
                            aria-label="Delete image"
                            disabled={mutation.isPending}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => {
                              if (window.confirm('Remove this image from the product gallery?')) {
                                mutation.mutate({
                                  path: `/${item.id}`,
                                  method: 'DELETE',
                                })
                              }
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) {
            setEditor(null)
          }
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-xl p-0 sm:max-w-xl">
          <DialogHeader className="border-b px-5 py-5 pr-12 text-left sm:px-8 sm:pr-12">
            <DialogTitle className="font-display text-xl font-semibold">
              {editor?.kind === 'edit'
                ? 'Edit image'
                : editor?.kind === 'replace'
                  ? 'Replace image'
                  : 'Upload image'}
            </DialogTitle>

            <DialogDescription>{product.name}</DialogDescription>
          </DialogHeader>

          <div className="min-w-0 space-y-4 p-5 sm:p-8">
            {editor?.kind === 'upload' && (
              <UploadEditor
                key="upload"
                pending={mutation.isPending}
                onClose={() => setEditor(null)}
                onSave={(data) =>
                  mutation.mutate({
                    path: '/upload',
                    method: 'POST',
                    data,
                  })
                }
              />
            )}

            {editor?.kind === 'replace' && (
              <UploadEditor
                key={editor.item.id}
                item={editor.item}
                pending={mutation.isPending}
                onClose={() => setEditor(null)}
                onSave={(data) =>
                  mutation.mutate({
                    path: `/${editor.item.id}/replace`,
                    method: 'POST',
                    data,
                  })
                }
              />
            )}

            {editor?.kind === 'edit' && (
              <MediaEditor
                key={editor.item.id}
                item={editor.item}
                finishes={finishes}
                pending={mutation.isPending}
                onClose={() => setEditor(null)}
                onSave={(data) =>
                  mutation.mutate({
                    path: `/${editor.item.id}`,
                    method: 'PATCH',
                    data,
                  })
                }
              />
            )}

            {mutation.isError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
              >
                {mutation.error.message}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function MediaPage() {
  const [selectedId, setSelectedId] = useState('')

  const productsQuery = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: ({ signal }) => apiRequest<{ products: Product[] }>('/admin/products', { signal }),
  })

  const products = productsQuery.data?.products ?? []

  const productId =
    products.find((product) => product.id === selectedId)?.id ?? products[0]?.id ?? ''

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Media library"
        description="Manage product photography and Studio images."
      />

      <Card className="py-0">
        <CardContent className="p-5 sm:p-6">
          <div className="w-full max-w-md">
            <Field label="Select product">
              <select
                className={selectClass}
                value={productId}
                disabled={!products.length}
                onChange={(event) => setSelectedId(event.target.value)}
              >
                {!products.length && (
                  <option value="">
                    {productsQuery.isPending ? 'Loading products...' : 'No products available'}
                  </option>
                )}

                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                    {product.status !== 'ACTIVE' ? ` (${product.status.toLowerCase()})` : ''}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {productsQuery.isError && (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-destructive">{productsQuery.error.message}</p>

              <Button variant="outline" onClick={() => void productsQuery.refetch()}>
                Try again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {productId && <ProductMediaLibrary key={productId} productId={productId} />}
    </div>
  )
}
