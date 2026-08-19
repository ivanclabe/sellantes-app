export interface Filters {
  dateFrom: string
  dateTo: string
  empresa: string
  ubicacion: string
  sector: string
  nivelInteres: string
  producto: string
}

export const EMPTY_FILTERS: Filters = {
  dateFrom: '',
  dateTo: '',
  empresa: '',
  ubicacion: '',
  sector: '',
  nivelInteres: '',
  producto: '',
}
