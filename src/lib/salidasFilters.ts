export interface SalidasFilters {
  dateFrom: string
  dateTo: string
  empresa: string
  solicitante: string
  motivo: string
}

export const EMPTY_SALIDAS_FILTERS: SalidasFilters = {
  dateFrom: '',
  dateTo: '',
  empresa: '',
  solicitante: '',
  motivo: '',
}
