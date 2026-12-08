/** representa el estado posible de una tarea */
export type EstadoTarea = ('PENDING' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELED');

/**representa la dificultad posible de una tarea */
export type DificultadTarea = ('Facil'  |'Medio' | 'Dificil');

/** representa la prioridad de una tarea */
export type PrioridadTarea = ('BAJA' | 'MEDIA' | 'ALTA');

/** representa el orden posible de una tarea */
export type CriterioOrden = ('TITULO' | 'VENCIMIENTO' | 'CREACION' | 'DIFICULTAD');


export interface TareaDTO {
    id : string
    titulo : string
    descripcion : string | null
    estado : EstadoTarea
    dificultad: DificultadTarea
    prioridad: PrioridadTarea
    creacion: string
    ultimaEdicion: string | null
    vencimiento: string | null
    eliminada: boolean
    relacionadas: string[]
}

export interface MetricesCategorias {
    cantidad : number
    porcentaje : number
}

export interface EstadisticasTareas {
    total : number
    porEstado : Record<EstadoTarea , MetricesCategorias> 
    porDificultad : Record<DificultadTarea, MetricesCategorias>
    
}


