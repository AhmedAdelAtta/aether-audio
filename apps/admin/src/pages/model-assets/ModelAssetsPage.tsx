import { useState } from 'react'
import type { FormEvent } from 'react'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { Box, Upload, Download, Trash2, CheckCircle2, Power, LoaderCircle } from 'lucide-react'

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

interface ModelAsset {
  id: string
  name: string
  version: number
  url: string
  fileSize: number | null
  isActive: boolean
  isConfiguratorReady: boolean
  createdAt: string
}

interface ModelResponse {
  product: {
    id: string
    name: string
    slug: string
    isConfigurable: boolean
  }
  models: ModelAsset[]
}

type Editor = { kind: 'upload' } | { kind: 'activate'; model: ModelAsset } | null

const selectClass = 'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm'

function formatSize(bytes: number | null) {
  if (bytes == null) return 'Unknown size'

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return `${Math.round(bytes / 1024)} KB`
}

async function downloadModel(model: ModelAsset) {
  try {
    const response = await fetch(new URL(model.url, env.apiUrl).href)

    if (!response.ok) {
      throw new Error('Unable to download model.')
    }

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = `${model.name.replace(/[^a-zA-Z0-9_-]+/g, '-')}-v${model.version}.glb`

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch {
    toast.error('Unable to download model.')
  }
}

function ProductModels({ productId }: { productId: string }) {
  const queryClient = useQueryClient()
  const { session } = useAuth()

  const canWrite = session?.administrator.permissions.includes('media:write') ?? false

  const [editor, setEditor] = useState<Editor>(null)
  const [file, setFile] = useState<File | null>(null)

  const queryKey = ['admin', 'product-models', productId]

  const endpoint = `/admin/products/${productId}/models`

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => apiRequest<ModelResponse>(endpoint, { signal }),
  })

  const mutation = useMutation({
    mutationFn: ({
      path,
      method,
      data,
    }: {
      path: string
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
      setFile(null)

      toast.success('Model assets updated.')
    },

    onError: (error) => {
      toast.error(error.message)
    },
  })

  function openEditor(value: Editor) {
    mutation.reset()
    setFile(null)
    setEditor(value)
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!file) {
      toast.error('Select a GLB model.')
      return
    }

    const data = new FormData(event.currentTarget)

    data.set('file', file)

    mutation.mutate({
      path: '/upload',
      method: 'POST',
      data,
    })
  }

  function activate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (editor?.kind !== 'activate') return

    const data = new FormData(event.currentTarget)

    mutation.mutate({
      path: `/${editor.model.id}/activate`,
      method: 'PATCH',
      data: {
        isConfiguratorReady: data.has('isConfiguratorReady'),
      },
    })
  }

  if (query.isPending) {
    return (
      <Card className="py-0">
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 p-6">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />

          <p className="text-sm text-muted-foreground">Loading 3D assets...</p>
        </CardContent>
      </Card>
    )
  }

  if (query.isError) {
    return (
      <Card className="py-0">
        <CardContent className="space-y-4 p-6">
          <p className="font-medium">Unable to load 3D assets.</p>

          <p className="text-sm text-muted-foreground">{query.error.message}</p>

          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { product, models } = query.data

  const stats = [
    {
      label: 'Total models',
      value: models.length,
    },
    {
      label: 'Active models',
      value: models.filter((model) => model.isActive).length,
    },
    {
      label: 'Studio ready',
      value: models.filter((model) => model.isActive && model.isConfiguratorReady).length,
    },
  ]

  return (
    <div className="min-w-0 space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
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
                {product.name} models
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage GLB files and model versions.
              </p>
            </div>

            {canWrite && (
              <Button
                className="h-10 gap-2 rounded-lg px-4"
                disabled={mutation.isPending}
                onClick={() => openEditor({ kind: 'upload' })}
              >
                <Upload className="size-4" />
                Upload model
              </Button>
            )}
          </div>

          {!product.isConfigurable && (
            <div className="rounded-lg border bg-muted/30 px-4 py-3">
              <p className="text-sm text-muted-foreground">
                This product is not currently enabled for the Studio configurator.
              </p>
            </div>
          )}

          {models.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
              <Box className="size-10 text-muted-foreground" />

              <p className="font-medium">No 3D models yet</p>

              <p className="text-sm text-muted-foreground">
                Upload a GLB file to add a product model.
              </p>
            </div>
          ) : (
            <div className="divide-y rounded-xl border">
              {models.map((model) => (
                <div key={model.id} className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border bg-muted/40">
                    <Box className="size-8 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="break-words font-medium">{model.name}</p>

                    <p className="text-xs text-muted-foreground">
                      Version {model.version}
                      {' · GLB · '}
                      {formatSize(model.fileSize)}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant={model.isActive ? 'default' : 'secondary'}>
                        {model.isActive ? 'Active' : 'Inactive'}
                      </Badge>

                      {model.isConfiguratorReady && (
                        <Badge variant="outline" className="gap-1.5">
                          <CheckCircle2 className="size-3" />
                          Studio ready
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-2 rounded-lg"
                      onClick={() => void downloadModel(model)}
                    >
                      <Download className="size-3.5" />
                      Download
                    </Button>

                    {canWrite && (
                      <>
                        <Button
                          variant={model.isActive ? 'outline' : 'default'}
                          size="sm"
                          disabled={mutation.isPending}
                          className="h-9 gap-2 rounded-lg"
                          onClick={() => {
                            if (model.isActive) {
                              mutation.mutate({
                                path: `/${model.id}/deactivate`,
                                method: 'PATCH',
                              })
                            } else {
                              openEditor({
                                kind: 'activate',
                                model,
                              })
                            }
                          }}
                        >
                          <Power className="size-3.5" />

                          {model.isActive ? 'Deactivate' : 'Activate'}
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={model.isActive || mutation.isPending}
                          title={model.isActive ? 'Deactivate before deleting' : 'Delete model'}
                          aria-label="Delete model"
                          className="size-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => {
                            if (window.confirm(`Delete ${model.name}, version ${model.version}?`)) {
                              mutation.mutate({
                                path: `/${model.id}`,
                                method: 'DELETE',
                              })
                            }
                          }}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </>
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
            setFile(null)
          }
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-xl p-0 sm:max-w-lg">
          <DialogHeader className="border-b px-6 py-5 pr-12 text-left">
            <DialogTitle className="font-display text-xl font-semibold">
              {editor?.kind === 'activate' ? 'Activate model' : 'Upload 3D model'}
            </DialogTitle>

            <DialogDescription>{product.name}</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 p-6">
            {editor?.kind === 'upload' && (
              <form onSubmit={upload} className="space-y-6">
                <fieldset disabled={mutation.isPending} className="min-w-0 space-y-5">
                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-sm font-medium">Model name</span>

                    <Input
                      name="name"
                      required
                      maxLength={160}
                      defaultValue={`${product.name} 3D Model`}
                      className="h-10 rounded-lg"
                    />
                  </label>

                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-sm font-medium">GLB file</span>

                    <Input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      required
                      className="h-auto min-h-10 rounded-lg py-2"
                      onChange={(event) => {
                        const selected = event.target.files?.[0] ?? null

                        if (
                          selected &&
                          (!selected.name.toLowerCase().endsWith('.glb') ||
                            selected.size > 25 * 1024 * 1024)
                        ) {
                          toast.error('Select a GLB file no larger than 25 MB.')

                          event.target.value = ''
                          setFile(null)
                          return
                        }

                        setFile(selected)
                      }}
                    />
                  </label>

                  <p className="text-xs text-muted-foreground">
                    Self-contained GLB version 2. Maximum file size: 25 MB.
                  </p>

                  <div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-5 text-center">
                    <Box className="size-10 text-muted-foreground" />

                    <p className="max-w-full break-all text-sm font-medium">
                      {file?.name ?? 'No model selected'}
                    </p>

                    {file && (
                      <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
                    )}
                  </div>
                </fieldset>

                <DialogFooter className="gap-2 border-t pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={mutation.isPending}
                    onClick={() => setEditor(null)}
                    className="h-10 rounded-lg px-5"
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    disabled={mutation.isPending || !file}
                    className="h-10 rounded-lg px-5"
                  >
                    {mutation.isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}

                    {mutation.isPending ? 'Uploading...' : 'Upload model'}
                  </Button>
                </DialogFooter>
              </form>
            )}

            {editor?.kind === 'activate' && (
              <form onSubmit={activate} className="space-y-6">
                <div className="space-y-2 rounded-xl border bg-muted/20 p-4">
                  <p className="font-medium">{editor.model.name}</p>

                  <p className="text-sm text-muted-foreground">Version {editor.model.version}</p>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  Activating this model will deactivate the previously active model for this
                  product.
                </p>

                {product.isConfigurable && (
                  <div className="space-y-3 rounded-xl border p-4">
                    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                      <input
                        type="checkbox"
                        name="isConfiguratorReady"
                        disabled={mutation.isPending}
                        defaultChecked={editor.model.isConfiguratorReady}
                        className="size-4 shrink-0 accent-[#c5f547]"
                      />
                      Mark as Studio ready
                    </label>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Only enable this if the model has been verified with the Studio viewer and its
                      material controls.
                    </p>
                  </div>
                )}

                <DialogFooter className="gap-2 border-t pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={mutation.isPending}
                    onClick={() => setEditor(null)}
                    className="h-10 rounded-lg px-5"
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="h-10 rounded-lg px-5"
                  >
                    {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
                    Activate model
                  </Button>
                </DialogFooter>
              </form>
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

export function ModelAssetsPage() {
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
        title="3D assets"
        description="Manage product models, versions and Studio assets."
      />

      <Card className="py-0">
        <CardContent className="p-5 sm:p-6">
          <label className="flex w-full max-w-md flex-col gap-2">
            <span className="text-sm font-medium">Select product</span>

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
          </label>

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

      {productId && <ProductModels key={productId} productId={productId} />}
    </div>
  )
}
