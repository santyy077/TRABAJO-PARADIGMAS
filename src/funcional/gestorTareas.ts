import { Tarea } from '../modelos/Tarea.js';
import type { DificultadTarea, EstadoTarea, EstadisticasTareas } from '../modelos/tipos.js';

/**
 * Agrega una nueva tarea a la lista de forma inmutable (funcion pura).
 * @param tareas Lista original de tareas (solo lectura).
 * @param nuevaTarea Instancia de la nueva tarea a agregar.
 * @returns Nuevo arreglo con todas las tareas mas la nueva.
 */
export const agregarTareaFunc = (tareas: readonly Tarea[], nuevaTarea: Tarea): Tarea[] => {
    return [...tareas, nuevaTarea];
};

/**
 * Filtra y devuelve unicamente las tareas que no fueron eliminadas logicamente.
 * @param tareas Lista de tareas a evaluar.
 * @returns Nuevo arreglo solo con las tareas activas.
 */
export const obtenerTareasActivasFunc = (tareas: readonly Tarea[]): Tarea[] => {
    return tareas.filter((t) => !t.eliminada);
};

/**
 * Filtra las tareas activas que coincidan con un estado especifico.
 * Aplica composicion de funciones reutilizando obtenerTareasActivasFunc.
 * @param tareas Lista de tareas a filtrar.
 * @param estadoBuscado Estado por el cual se desea filtrar.
 * @returns Nuevo arreglo con las tareas activas que tienen ese estado.
 */
export const filtrarTareasPorEstadoFunc = (
    tareas: readonly Tarea[],
    estadoBuscado: EstadoTarea
): Tarea[] => {
    return obtenerTareasActivasFunc(tareas).filter((t) => t.estado === estadoBuscado);
};

/**
 * Ordena las tareas por fecha de vencimiento de forma ascendente sin mutar el arreglo original.
 * Las tareas sin fecha de vencimiento quedan al final.
 * @param tareas Lista de tareas a ordenar.
 * @returns Nueva copia del arreglo ordenada por vencimiento.
 */
export const ordenarPorVencimientoFunc = (tareas: readonly Tarea[]): Tarea[] => {
    return [...tareas].sort((a, b) => {
        const fechaA = a.vencimiento ? Date.parse(a.vencimiento) : Infinity;
        const fechaB = b.vencimiento ? Date.parse(b.vencimiento) : Infinity;
        return fechaA - fechaB;
    });
};

/**
 * Obtiene las tareas activas de un estado especifico ordenadas por fecha de vencimiento.
 * Ejemplo de composicion de funciones puras.
 * @param tareas Lista de tareas original.
 * @param estado Estado a buscar.
 * @returns Nuevo arreglo filtrado y ordenado.
 */
export const obtenerTareasPorEstadoOrdenadasFunc = (
    tareas: readonly Tarea[],
    estado: EstadoTarea
): Tarea[] => {
    return ordenarPorVencimientoFunc(filtrarTareasPorEstadoFunc(tareas, estado));
};

export const buscarTareaPorTituloFunc = (tareas: readonly Tarea[], textoBusqueda: string): Tarea[] => {
    const activas = obtenerTareasActivasFunc(tareas);
    const termino = textoBusqueda.trim().toLowerCase();
    if (termino === '') return activas;
    return activas.filter((t) => t.titulo.toLowerCase().includes(termino) || (t.descripcion?.toLowerCase().includes(termino) ?? false));
}

export const contarPorEstadoFunc = (tareas: readonly Tarea[]): Record<EstadoTarea, number> => {
    const activas = obtenerTareasActivasFunc(tareas);
    const inicial: Record<EstadoTarea, number> = {
        PENDING: 0,
        IN_PROGRESS: 0,
        FINISHED: 0,
        CANCELED: 0,
    };
    return activas.reduce((acc, tarea) => {

        return { ...acc, [tarea.estado]: acc[tarea.estado] + 1 };
    }, inicial);

}

export const contarPorDificultadFunc = (tareas: readonly Tarea[]): Record<DificultadTarea, number> => {

    const activas = obtenerTareasActivasFunc(tareas);
    const inicial: Record<DificultadTarea, number> = {
        Facil: 0,
        Medio: 0,
        Dificil: 0,
    };

    return activas.reduce((acc, tarea) => {
        return { ...acc, [tarea.dificultad]: acc[tarea.dificultad] + 1 };
    }, inicial);

}

export const calcularPorcentajeFunc = (cantidad: number, total: number): number => {
    if (total === 0) {
        return 0;
    }
    return Number(((cantidad / total) * 100).toFixed(2));
}

export const calcularEstadisticasFunc = (tareas: readonly Tarea[]): EstadisticasTareas => {

    const activas = obtenerTareasActivasFunc(tareas);
    const total = activas.length;
    const conteoEstados = contarPorEstadoFunc(activas);
    const conteoDificultad = contarPorDificultadFunc(activas);

    const crearMetrica = (cantidad: number) => ({
        cantidad,
        porcentaje: calcularPorcentajeFunc(cantidad, total),
    });

    return {
        total,
        porEstado: {
            PENDING: crearMetrica(conteoEstados.PENDING),
            IN_PROGRESS: crearMetrica(conteoEstados.IN_PROGRESS),
            FINISHED: crearMetrica(conteoEstados.FINISHED),
            CANCELED: crearMetrica(conteoEstados.CANCELED),
        },
        porDificultad: {
            Facil: crearMetrica(conteoDificultad.Facil),
            Medio: crearMetrica(conteoDificultad.Medio),
            Dificil: crearMetrica(conteoDificultad.Dificil),
        },
    };
}







