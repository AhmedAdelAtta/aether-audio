export type CatalogueSpecificationType = 'TEXT' | 'NUMBER' | 'BOOLEAN'

interface SpecificationBase {
  id: string
  key: string
  label: string

  group: string | null
  unit: string | null

  isComparable: boolean
  sortOrder: number
}

export type CatalogueSpecification = SpecificationBase &
  (
    | {
        valueType: 'TEXT'
        value: string
      }
    | {
        valueType: 'NUMBER'
        value: number
      }
    | {
        valueType: 'BOOLEAN'
        value: boolean
      }
  )
