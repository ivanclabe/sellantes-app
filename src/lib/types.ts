export interface PersonaContacto {
  nombre: string | null
  cargo: string | null
}

export interface DatosContacto {
  correo: string | null
  whatsapp: string | null
  telefono: string | null
}

export type NivelInteres = 'Alto' | 'Medio' | 'Bajo' | 'No indicado' | (string & {})

export interface Visita {
  id: number
  created_at: string
  nombre_empresa: string | null
  fecha_visita: string | null
  ubicacion: string | null
  sector_actividad: string | null
  persona_contacto: PersonaContacto | null
  datos_contacto: DatosContacto | null
  situacion_actual: string | null
  producto_marca_competencia: string | null
  consumo_mensual: string | null
  precio_referencia: string | null
  nivel_interes: NivelInteres | null
  acciones_solicitadas: string[] | null
  acuerdos_compromisos: string[] | null
  quejas_reclamos: string | null
  resumen_ejecutivo: string | null
  gmail_message_id?: string | null
}

// Forma flexible: la tabla aún no tiene filas, así que el shape real de cada
// producto (string suelto u objeto con campos como producto/cantidad) se
// confirma cuando lleguen datos reales.
export type ProductoSalida = string | Record<string, unknown>

export interface SalidaAlmacen {
  id: number
  created_at: string
  gmail_message_id: string | null
  empresa_cliente: string | null
  solicitante_nombre: string | null
  solicitante_email: string | null
  motivo: string | null
  productos: ProductoSalida[] | null
  fecha_solicitud: string | null
  asunto_original: string | null
  resumen_ejecutivo: string | null
}
