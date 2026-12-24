import { useState } from 'react'
import type { FormEvent } from 'react'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { Plus, Search, Pencil, Headphones, LoaderCircle } from 'lucide-react'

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
import { env } from '@/config/env'

type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED'

interface ProductForm {
  name: string
  slug: string
  categoryId: string
  tagline: string
  shortDescription: string
  description: string
  status: ProductStatus
  isFeatured: boolean
  isConfigurable: boolean
  sortOrder: number
}

interface Product {
  id: string
  name: string
  slug: string
  categoryId: string
  tagline: string | null
  shortDescription: string | null
  description: string | null
  status: ProductStatus
  isFeatured: boolean
  isConfigurable: boolean
  sortOrder: number
  basePrice: number
  currency: string

  category: {
    id: string
    name: string
  }

  media: {
    url: string
    altText: string | null
  }[]

  _count: {
    variants: number
  }
}

interface Category {
  id: string
  name: string
  isActive: boolean
}

interface ProductsResponse {
  products: Product[]
  categories: Category[]
}

const emptyForm: ProductForm = {
  name: '',
  slug: '',
  categoryId: '',
  tagline: '',
  shortDescription: '',
  description: '',
  status: 'DRAFT',
  isFeatured: false,
  isConfigurable: false,
  sortOrder: 0,
}

const fieldClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(price / 100)
}

function resolveMediaUrl(url: string) {
  return new URL(url, env.apiUrl).href
}

export function ProductsPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()

  const canWrite = session?.administrator.permissions.includes('catalogue:write') ?? false

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [editorOpen, setEditorOpen] = useState(false)

  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const [form, setForm] = useState<ProductForm>(emptyForm)

  const productsQuery = useQuery({
    queryKey: ['admin', 'products'],

    queryFn: ({ signal }) => apiRequest<ProductsResponse>('/admin/products', { signal }),
  })

  const products = productsQuery.data?.products ?? []

  const categories = productsQuery.data?.categories ?? []

  const saveProduct = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: ProductForm }) => {
      if (!session) {
        throw new Error('Session unavailable.')
      }

      return apiRequest<Product>(id ? `/admin/products/${id}` : '/admin/products', {
        method: id ? 'PUT' : 'POST',
        headers: {
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify(data),
      })
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'products'],
      })

      toast.success(editingProduct ? 'Product updated.' : 'Product created.')

      setEditorOpen(false)
    },

    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to save product.')
    },
  })

  const filteredProducts = products.filter((product) => {
    const term = search.trim().toLowerCase()

    const matchesSearch =
      product.name.toLowerCase().includes(term) ||
      product.slug.toLowerCase().includes(term) ||
      product.category.name.toLowerCase().includes(term)

    const matchesStatus = statusFilter === 'ALL' || product.status === statusFilter

    return matchesSearch && matchesStatus
  })

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function openCreate() {
    saveProduct.reset()
    setEditingProduct(null)

    setForm({
      ...emptyForm,
      categoryId: categories.find((category) => category.isActive)?.id ?? '',
    })

    setEditorOpen(true)
  }

  function openEdit(product: Product) {
    saveProduct.reset()
    setEditingProduct(product)

    setForm({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      tagline: product.tagline ?? '',
      shortDescription: product.shortDescription ?? '',
      description: product.description ?? '',
      status: product.status,
      isFeatured: product.isFeatured,
      isConfigurable: product.isConfigurable,
      sortOrder: product.sortOrder,
    })

    setEditorOpen(true)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    saveProduct.mutate({
      id: editingProduct?.id,
      data: form,
    })
  }

  const stats = [
    {
      label: 'Total products',
      value: products.length,
    },
    {
      label: 'Published',
      value: products.filter((product) => product.status === 'ACTIVE').length,
    },
    {
      label: 'Drafts',
      value: products.filter((product) => product.status === 'DRAFT').length,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage your product catalogue."
        actions={
          canWrite ? (
            <Button onClick={openCreate} disabled={!productsQuery.isSuccess}>
              <Plus className="size-4" />
              Add product
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{stat.label}</p>

              <p className="mt-2 font-display text-3xl font-semibold">
                {productsQuery.isSuccess ? stat.value : '—'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-9"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={`${fieldClass} sm:w-44`}
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {productsQuery.isPending ? (
            <div className="flex justify-center py-16">
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : productsQuery.isError ? (
            <div className="space-y-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">Unable to load products.</p>

              <Button variant="outline" onClick={() => void productsQuery.refetch()}>
                Try again
              </Button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No products found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Variants</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                          {product.media[0] ? (
                            <img
                              src={resolveMediaUrl(product.media[0].url)}
                              alt={product.media[0].altText ?? product.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <Headphones className="size-5 text-muted-foreground" />
                          )}
                        </div>

                        <div>
                          <p className="font-medium">{product.name}</p>

                          <p className="text-xs text-muted-foreground">{product.category.name}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {product._count.variants > 0
                        ? formatPrice(product.basePrice, product.currency)
                        : '—'}
                    </TableCell>

                    <TableCell>{product._count.variants}</TableCell>

                    <TableCell>
                      <Badge variant={product.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {product.status === 'ACTIVE'
                          ? 'Published'
                          : product.status === 'DRAFT'
                            ? 'Draft'
                            : 'Archived'}
                      </Badge>
                    </TableCell>

                    <TableCell>{product.isFeatured ? 'Yes' : 'No'}</TableCell>

                    <TableCell className="text-right">
                      {canWrite && (
                        <Button variant="ghost" size="sm" onClick={() => openEdit(product)}>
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
        </CardContent>
      </Card>

      <Dialog
        open={editorOpen}
        onOpenChange={(open) => {
          if (!saveProduct.isPending) {
            setEditorOpen(open)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit product' : 'Add product'}</DialogTitle>

            <DialogDescription>
              {editingProduct ? 'Update the product information.' : 'Create a new draft product.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="product-name">Product name</Label>

                <Input
                  id="product-name"
                  value={form.name}
                  maxLength={160}
                  required
                  onChange={(event) => {
                    const name = event.target.value

                    setForm((current) => ({
                      ...current,
                      name,
                      slug: editingProduct ? current.slug : createSlug(name),
                    }))
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-slug">Slug</Label>

                <Input
                  id="product-slug"
                  value={form.slug}
                  maxLength={160}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                  onChange={(event) => updateField('slug', event.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-category">Category</Label>

                <select
                  id="product-category"
                  className={fieldClass}
                  value={form.categoryId}
                  required
                  onChange={(event) => updateField('categoryId', event.target.value)}
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {!category.isActive ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-status">Status</Label>

                <select
                  id="product-status"
                  className={fieldClass}
                  value={form.status}
                  disabled={!editingProduct}
                  onChange={(event) => updateField('status', event.target.value as ProductStatus)}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="ACTIVE">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-tagline">Tagline</Label>

              <Input
                id="product-tagline"
                value={form.tagline}
                maxLength={255}
                onChange={(event) => updateField('tagline', event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-short-description">Short description</Label>

              <textarea
                id="product-short-description"
                rows={3}
                maxLength={2000}
                className={fieldClass}
                value={form.shortDescription}
                onChange={(event) => updateField('shortDescription', event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-description">Full description</Label>

              <textarea
                id="product-description"
                rows={5}
                maxLength={20000}
                className={fieldClass}
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-sort-order">Sort order</Label>

              <Input
                id="product-sort-order"
                type="number"
                min={0}
                max={100000}
                step={1}
                required
                value={form.sortOrder}
                onChange={(event) => updateField('sortOrder', Number(event.target.value))}
              />
            </div>

            <div className="space-y-3 rounded-lg border p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(event) => updateField('isFeatured', event.target.checked)}
                  className="size-4 accent-[#c5f547]"
                />
                Featured product
              </label>

              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isConfigurable}
                  onChange={(event) => updateField('isConfigurable', event.target.checked)}
                  className="size-4 accent-[#c5f547]"
                />
                Enable Studio configurator
              </label>
            </div>

            {!editingProduct && (
              <p className="text-xs text-muted-foreground">
                New products remain drafts until their variants and pricing are configured.
              </p>
            )}

            {saveProduct.isError && (
              <p role="alert" className="text-sm text-destructive">
                {saveProduct.error instanceof Error
                  ? saveProduct.error.message
                  : 'Unable to save product.'}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={saveProduct.isPending}
                onClick={() => setEditorOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={saveProduct.isPending}>
                {saveProduct.isPending && <LoaderCircle className="size-4 animate-spin" />}

                {saveProduct.isPending
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save changes'
                    : 'Create product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
