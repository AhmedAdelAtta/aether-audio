import { useState } from 'react'
import type { ComponentProps, FormEvent, ReactNode } from 'react'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { Plus, Pencil, Trash2, LoaderCircle, ChevronDown } from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

interface ProductOption {
  id: string
  name: string
  currency: string
  status: string
}

interface CatalogueOption {
  id: string
  name: string
  isActive: boolean
  hexColor?: string
}

interface Inventory {
  quantity: number
  reservedQuantity: number
  lowStockThreshold: number
  trackInventory: boolean
  allowBackorder: boolean
}

interface Variant {
  id: string
  finishId: string
  materialId: string
  finish: CatalogueOption
  material: CatalogueOption
  sku: string
  price: number
  compareAtPrice: number | null
  weightGrams: number | null
  isActive: boolean
  isDefault: boolean
  sortOrder: number
  inventory: Inventory | null
}

type ValueType = 'TEXT' | 'NUMBER' | 'BOOLEAN'

interface Specification {
  id: string
  key: string
  label: string
  group: string | null
  valueType: ValueType
  textValue: string | null
  numberValue: string | number | null
  booleanValue: boolean | null
  unit: string | null
  isComparable: boolean
  sortOrder: number
}

interface Configuration {
  product: ProductOption & {
    variants: Variant[]
    specifications: Specification[]
  }
  finishes: CatalogueOption[]
  materials: CatalogueOption[]
}

const inputClass = 'h-10 w-full rounded-lg text-sm'

const selectClass =
  'h-10 w-full appearance-none rounded-lg border border-input bg-background pl-3 pr-10 text-sm shadow-xs outline-none transition-colors hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50'

const fieldGridClass = 'grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2'

const tableClass =
  '[&_th]:h-11 [&_th]:bg-muted/40 [&_th]:font-medium [&_td]:py-3.5 [&_td]:align-middle'

function Select({ children, className = '', ...props }: ComponentProps<'select'>) {
  return (
    <span className="relative block w-full min-w-0">
      <select {...props} className={`${selectClass} ${className}`}>
        {children}
      </select>

      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="block text-sm font-medium leading-5">{label}</span>

      {children}
    </label>
  )
}

function Check({ label, name, checked }: { label: string; name: string; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm leading-5">
      <input
        type="checkbox"
        name={name}
        defaultChecked={checked}
        className="size-4 shrink-0 cursor-pointer rounded accent-[#c5f547] disabled:cursor-not-allowed"
      />

      <span>{label}</span>
    </label>
  )
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value / 100)
}

function specificationValue(item: Specification) {
  if (item.valueType === 'BOOLEAN') {
    return item.booleanValue ? 'Yes' : 'No'
  }

  const value = item.valueType === 'NUMBER' ? item.numberValue : item.textValue

  return `${value ?? ''} ${item.unit ?? ''}`.trim()
}

function VariantEditor({
  variant,
  config,
  pending,
  onSave,
  onClose,
}: {
  variant: Variant | null
  config: Configuration
  pending: boolean
  onSave: (data: object) => void
  onClose: () => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    const originalPrice = String(form.get('compareAtPrice') ?? '')

    const weight = String(form.get('weightGrams') ?? '')

    onSave({
      finishId: String(form.get('finishId')),
      materialId: String(form.get('materialId')),
      sku: String(form.get('sku')).trim(),
      price: Math.round(Number(form.get('price')) * 100),
      compareAtPrice: originalPrice ? Math.round(Number(originalPrice) * 100) : null,
      weightGrams: weight ? Number(weight) : null,
      quantity: Number(form.get('quantity')),
      lowStockThreshold: Number(form.get('lowStockThreshold')),
      sortOrder: Number(form.get('sortOrder')),
      isActive: form.has('isActive'),
      isDefault: form.has('isDefault'),
      trackInventory: form.has('trackInventory'),
      allowBackorder: form.has('allowBackorder'),
    })
  }

  return (
    <form onSubmit={submit} className="min-w-0 space-y-6">
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <div className={fieldGridClass}>
          <Field label="Finish">
            <Select name="finishId" required defaultValue={variant?.finishId ?? ''}>
              <option value="">Select finish</option>

              {config.finishes
                .filter((item) => item.isActive || item.id === variant?.finishId)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {!item.isActive ? ' (Inactive)' : ''}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="Material">
            <Select name="materialId" required defaultValue={variant?.materialId ?? ''}>
              <option value="">Select material</option>

              {config.materials
                .filter((item) => item.isActive || item.id === variant?.materialId)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {!item.isActive ? ' (Inactive)' : ''}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="SKU">
            <Input
              name="sku"
              required
              maxLength={80}
              defaultValue={variant?.sku ?? ''}
              placeholder="ONE-OBS-ALU"
              className={inputClass}
            />
          </Field>

          <Field label="Weight (grams)">
            <Input
              name="weightGrams"
              type="number"
              min={1}
              max={1000000}
              step={1}
              defaultValue={variant?.weightGrams ?? ''}
              className={inputClass}
            />
          </Field>

          <Field label={`Selling price (${config.product.currency})`}>
            <Input
              name="price"
              type="number"
              min={0}
              max={21474836.47}
              step="0.01"
              required
              defaultValue={variant ? variant.price / 100 : ''}
              className={inputClass}
            />
          </Field>

          <Field label="Original price (optional)">
            <Input
              name="compareAtPrice"
              type="number"
              min={0}
              max={21474836.47}
              step="0.01"
              defaultValue={variant?.compareAtPrice != null ? variant.compareAtPrice / 100 : ''}
              className={inputClass}
            />
          </Field>

          <Field label="Stock quantity">
            <Input
              name="quantity"
              type="number"
              min={variant?.inventory?.reservedQuantity ?? 0}
              max={1000000}
              step={1}
              required
              defaultValue={variant?.inventory?.quantity ?? 0}
              className={inputClass}
            />
          </Field>

          <Field label="Low-stock threshold">
            <Input
              name="lowStockThreshold"
              type="number"
              min={0}
              max={1000000}
              step={1}
              required
              defaultValue={variant?.inventory?.lowStockThreshold ?? 5}
              className={inputClass}
            />
          </Field>

          <Field label="Sort order">
            <Input
              name="sortOrder"
              type="number"
              min={0}
              max={100000}
              step={1}
              required
              defaultValue={variant?.sortOrder ?? 0}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="space-y-4 rounded-xl border bg-muted/20 p-5">
          <p className="text-sm font-medium">Variant settings</p>

          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Check label="Active variant" name="isActive" checked={variant?.isActive ?? true} />

            <Check
              label="Default variant"
              name="isDefault"
              checked={variant?.isDefault ?? config.product.variants.length === 0}
            />

            <Check
              label="Track inventory"
              name="trackInventory"
              checked={variant?.inventory?.trackInventory ?? true}
            />

            <Check
              label="Allow backorders"
              name="allowBackorder"
              checked={variant?.inventory?.allowBackorder ?? false}
            />
          </div>
        </div>

        {!!variant?.inventory?.reservedQuantity && (
          <div className="rounded-lg border bg-muted/30 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Reserved units:{' '}
              <span className="font-medium text-foreground">
                {variant.inventory.reservedQuantity}
              </span>
            </p>
          </div>
        )}
      </fieldset>

      <DialogFooter className="gap-2 border-t pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onClose}
          className="h-10 min-w-24 rounded-lg px-5"
        >
          Cancel
        </Button>

        <Button type="submit" disabled={pending} className="h-10 min-w-32 rounded-lg px-5">
          {pending && <LoaderCircle className="size-4 animate-spin" />}

          {pending ? 'Saving...' : 'Save variant'}
        </Button>
      </DialogFooter>
    </form>
  )
}

function SpecificationEditor({
  item,
  pending,
  onSave,
  onClose,
}: {
  item: Specification | null
  pending: boolean
  onSave: (data: object) => void
  onClose: () => void
}) {
  const [valueType, setValueType] = useState<ValueType>(item?.valueType ?? 'TEXT')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    onSave({
      key: String(form.get('key')).trim(),
      label: String(form.get('label')).trim(),
      group: String(form.get('group') ?? ''),
      valueType,
      textValue: valueType === 'TEXT' ? String(form.get('textValue')) : null,
      numberValue: valueType === 'NUMBER' ? Number(form.get('numberValue')) : null,
      booleanValue: valueType === 'BOOLEAN' ? form.get('booleanValue') === 'true' : null,
      unit: valueType === 'BOOLEAN' ? '' : String(form.get('unit') ?? ''),
      sortOrder: Number(form.get('sortOrder')),
      isComparable: form.has('isComparable'),
    })
  }

  return (
    <form onSubmit={submit} className="min-w-0 space-y-6">
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <div className={fieldGridClass}>
          <Field label="Label">
            <Input
              name="label"
              required
              maxLength={120}
              defaultValue={item?.label ?? ''}
              placeholder="Battery life"
              className={inputClass}
            />
          </Field>

          <Field label="Specification key">
            <Input
              name="key"
              required
              maxLength={100}
              pattern={'[A-Za-z][A-Za-z0-9_\\-]*'}
              defaultValue={item?.key ?? ''}
              placeholder="batteryLife"
              className={inputClass}
            />
          </Field>

          <Field label="Group">
            <Input
              name="group"
              maxLength={100}
              defaultValue={item?.group ?? ''}
              placeholder="Performance"
              className={inputClass}
            />
          </Field>

          <Field label="Value type">
            <Select
              value={valueType}
              onChange={(event) => setValueType(event.target.value as ValueType)}
            >
              <option value="TEXT">Text</option>
              <option value="NUMBER">Number</option>
              <option value="BOOLEAN">Yes / No</option>
            </Select>
          </Field>

          {valueType === 'TEXT' && (
            <Field label="Text value">
              <Input
                name="textValue"
                required
                maxLength={5000}
                defaultValue={item?.textValue ?? ''}
                className={inputClass}
              />
            </Field>
          )}

          {valueType === 'NUMBER' && (
            <Field label="Numeric value">
              <Input
                name="numberValue"
                type="number"
                min={-99999999.9999}
                max={99999999.9999}
                step="0.0001"
                required
                defaultValue={item?.numberValue ?? ''}
                className={inputClass}
              />
            </Field>
          )}

          {valueType === 'BOOLEAN' && (
            <Field label="Value">
              <Select name="booleanValue" defaultValue={item?.booleanValue ? 'true' : 'false'}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </Select>
            </Field>
          )}

          {valueType !== 'BOOLEAN' && (
            <Field label="Unit">
              <Input
                name="unit"
                maxLength={30}
                defaultValue={item?.unit ?? ''}
                placeholder="hours, mm, g"
                className={inputClass}
              />
            </Field>
          )}

          <Field label="Sort order">
            <Input
              name="sortOrder"
              type="number"
              min={0}
              max={100000}
              step={1}
              required
              defaultValue={item?.sortOrder ?? 0}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="space-y-2 rounded-xl border bg-muted/20 p-5">
          <Check
            label="Include in product comparison"
            name="isComparable"
            checked={item?.isComparable ?? true}
          />

          <p className="pl-7 text-xs leading-relaxed text-muted-foreground">
            Display this specification when customers compare products.
          </p>
        </div>
      </fieldset>

      <DialogFooter className="gap-2 border-t pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onClose}
          className="h-10 min-w-24 rounded-lg px-5"
        >
          Cancel
        </Button>

        <Button type="submit" disabled={pending} className="h-10 rounded-lg px-5">
          {pending && <LoaderCircle className="size-4 animate-spin" />}

          {pending ? 'Saving...' : 'Save specification'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type Editor =
  | { kind: 'variant'; item: Variant | null }
  | { kind: 'specification'; item: Specification | null }
  | null

function ProductConfiguration({ productId }: { productId: string }) {
  const queryClient = useQueryClient()
  const { session } = useAuth()

  const permissions = session?.administrator.permissions ?? []

  const canWriteCatalogue = permissions.includes('catalogue:write')

  const canWriteVariants = canWriteCatalogue && permissions.includes('inventory:write')

  const [editor, setEditor] = useState<Editor>(null)

  const queryKey = ['admin', 'product-configuration', productId]

  const endpoint = `/admin/products/${productId}`

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => apiRequest<Configuration>(`${endpoint}/configuration`, { signal }),
  })

  const save = useMutation({
    mutationFn: ({
      path,
      method,
      data,
    }: {
      path: string
      method: 'POST' | 'PUT' | 'DELETE'
      data?: object
    }) => {
      if (!session) {
        throw new Error('Session unavailable.')
      }

      return apiRequest(`${endpoint}/${path}`, {
        method,
        headers: {
          'X-CSRF-Token': session.csrfToken,
        },
        ...(data ? { body: JSON.stringify(data) } : {}),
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
      toast.success('Changes saved.')
    },

    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to save changes.')
    },
  })

  function openEditor(value: Editor) {
    save.reset()
    setEditor(value)
  }

  function submit(data: object) {
    if (!editor) return

    const resource = editor.kind === 'variant' ? 'variants' : 'specifications'

    save.mutate({
      path: editor.item ? `${resource}/${editor.item.id}` : resource,
      method: editor.item ? 'PUT' : 'POST',
      data,
    })
  }

  if (query.isPending) {
    return (
      <Card className="py-0">
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 p-6">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />

          <p className="text-sm text-muted-foreground">Loading product configuration...</p>
        </CardContent>
      </Card>
    )
  }

  if (query.isError) {
    return (
      <Card className="py-0">
        <CardContent className="space-y-4 p-6">
          <p className="font-medium">Unable to load product configuration.</p>

          <p className="text-sm text-muted-foreground">{query.error.message}</p>

          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const config = query.data
  const { product } = config

  return (
    <div className="min-w-0 space-y-6">
      <Card className="min-w-0 py-0">
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Variants & stock
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {product.variants.length} {product.variants.length === 1 ? 'variant' : 'variants'}
              </p>
            </div>

            {canWriteVariants && (
              <Button
                disabled={save.isPending}
                className="h-9 shrink-0 gap-2 rounded-lg px-4"
                onClick={() =>
                  openEditor({
                    kind: 'variant',
                    item: null,
                  })
                }
              >
                <Plus className="size-4" />
                Add variant
              </Button>
            )}
          </div>

          {product.variants.length === 0 ? (
            <div className="rounded-lg border border-dashed px-5 py-12 text-center">
              <p className="text-sm font-medium">No variants yet</p>

              <p className="mt-2 text-sm text-muted-foreground">
                Add a variant before publishing this product.
              </p>
            </div>
          ) : (
            <div className="min-w-0 overflow-x-auto rounded-lg border">
              <Table className={`min-w-[760px] ${tableClass}`}>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Variant</TableHead>

                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead>Status</TableHead>

                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {product.variants.map((variant) => {
                    const stock = variant.inventory

                    const available = stock ? stock.quantity - stock.reservedQuantity : 0

                    return (
                      <TableRow key={variant.id} className="transition-colors hover:bg-muted/30">
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <span
                              className="size-8 shrink-0 rounded-full border shadow-xs"
                              style={{
                                backgroundColor: variant.finish.hexColor,
                              }}
                            />

                            <div className="min-w-0 space-y-1">
                              <p className="font-medium leading-5">
                                {variant.finish.name}
                                {' / '}
                                {variant.material.name}
                              </p>

                              <p className="text-xs leading-4 text-muted-foreground">
                                {variant.sku}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <p className="font-medium tabular-nums">
                            {money(variant.price, product.currency)}
                          </p>

                          {variant.compareAtPrice != null && (
                            <p className="mt-1 text-xs text-muted-foreground line-through">
                              {money(variant.compareAtPrice, product.currency)}
                            </p>
                          )}
                        </TableCell>

                        <TableCell className="tabular-nums">{stock?.quantity ?? 0}</TableCell>

                        <TableCell>
                          {stock && !stock.trackInventory ? (
                            <Badge variant="secondary">Unlimited</Badge>
                          ) : (
                            <span
                              className={`font-medium tabular-nums ${
                                available === 0
                                  ? 'text-red-600'
                                  : available <= (stock?.lowStockThreshold ?? 5)
                                    ? 'text-amber-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {available}
                            </span>
                          )}

                          {stock?.allowBackorder && (
                            <p className="mt-1 text-xs text-muted-foreground">Backorders allowed</p>
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant={variant.isActive ? 'default' : 'secondary'}
                              className="px-2.5 py-0.5"
                            >
                              {variant.isActive ? 'Active' : 'Inactive'}
                            </Badge>

                            {variant.isDefault && (
                              <Badge variant="outline" className="px-2.5 py-0.5">
                                Default
                              </Badge>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="pr-4 text-right">
                          {canWriteVariants && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={save.isPending}
                              className="h-8 gap-2 rounded-md px-3"
                              onClick={() =>
                                openEditor({
                                  kind: 'variant',
                                  item: variant,
                                })
                              }
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0 py-0">
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">Specifications</h2>

              <p className="mt-1 text-sm text-muted-foreground">Technical product information.</p>
            </div>

            {canWriteCatalogue && (
              <Button
                disabled={save.isPending}
                className="h-9 shrink-0 gap-2 rounded-lg px-4"
                onClick={() =>
                  openEditor({
                    kind: 'specification',
                    item: null,
                  })
                }
              >
                <Plus className="size-4" />
                Add specification
              </Button>
            )}
          </div>

          {product.specifications.length === 0 ? (
            <div className="rounded-lg border border-dashed px-5 py-12 text-center">
              <p className="text-sm font-medium">No specifications yet</p>

              <p className="mt-2 text-sm text-muted-foreground">
                Add technical information for this product.
              </p>
            </div>
          ) : (
            <div className="min-w-0 overflow-x-auto rounded-lg border">
              <Table className={`min-w-[560px] ${tableClass}`}>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Specification</TableHead>

                    <TableHead>Value</TableHead>
                    <TableHead>Comparable</TableHead>

                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {product.specifications.map((item) => (
                    <TableRow key={item.id} className="transition-colors hover:bg-muted/30">
                      <TableCell className="pl-4">
                        <div className="space-y-1">
                          <p className="font-medium leading-5">{item.label}</p>

                          <p className="text-xs leading-4 text-muted-foreground">{item.key}</p>
                        </div>
                      </TableCell>

                      <TableCell className="max-w-xs whitespace-normal break-words">
                        {specificationValue(item)}
                      </TableCell>

                      <TableCell>
                        <span
                          className={
                            item.isComparable ? 'text-foreground' : 'text-muted-foreground'
                          }
                        >
                          {item.isComparable ? 'Yes' : 'No'}
                        </span>
                      </TableCell>

                      <TableCell className="pr-4">
                        {canWriteCatalogue && (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={save.isPending}
                              className="h-8 gap-2 rounded-md px-3"
                              onClick={() =>
                                openEditor({
                                  kind: 'specification',
                                  item,
                                })
                              }
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${item.label}`}
                              title={`Delete ${item.label}`}
                              disabled={save.isPending}
                              className="size-8 rounded-md text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => {
                                if (window.confirm(`Delete ${item.label}?`)) {
                                  save.mutate({
                                    path: `specifications/${item.id}`,
                                    method: 'DELETE',
                                  })
                                }
                              }}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open && !save.isPending) {
            setEditor(null)
          }
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-xl p-0 sm:max-w-2xl">
          <DialogHeader className="border-b px-5 py-5 pr-12 text-left sm:px-8 sm:pr-12">
            <DialogTitle className="font-display text-xl font-semibold tracking-tight">
              {editor?.item ? 'Edit' : 'Add'}{' '}
              {editor?.kind === 'variant' ? 'variant' : 'specification'}
            </DialogTitle>

            <DialogDescription className="mt-1 text-sm">{product.name}</DialogDescription>
          </DialogHeader>

          <div className="min-w-0 space-y-4 p-5 sm:p-8">
            {editor?.kind === 'variant' && (
              <VariantEditor
                key={editor.item?.id ?? 'new-variant'}
                variant={editor.item}
                config={config}
                pending={save.isPending}
                onSave={submit}
                onClose={() => setEditor(null)}
              />
            )}

            {editor?.kind === 'specification' && (
              <SpecificationEditor
                key={editor.item?.id ?? 'new-specification'}
                item={editor.item}
                pending={save.isPending}
                onSave={submit}
                onClose={() => setEditor(null)}
              />
            )}

            {save.isError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3"
              >
                <p className="text-sm text-destructive">{save.error.message}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function InventoryPage() {
  const [selectedId, setSelectedId] = useState('')

  const productsQuery = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: ({ signal }) =>
      apiRequest<{ products: ProductOption[] }>('/admin/products', { signal }),
  })

  const products = productsQuery.data?.products ?? []

  const productId =
    products.find((product) => product.id === selectedId)?.id ?? products[0]?.id ?? ''

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Inventory & configuration"
        description="Manage product variants, pricing, stock and specifications."
      />

      <Card className="py-0">
        <CardContent className="p-5 sm:p-6">
          <div className="w-full max-w-md">
            <Field label="Select product">
              <Select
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
              </Select>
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

      {productId && <ProductConfiguration key={productId} productId={productId} />}
    </div>
  )
}
