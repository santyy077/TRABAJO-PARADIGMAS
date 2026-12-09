import type { Tarea } from '../modelos/Tarea.js';
import type { EstadoTarea } from '../modelos/tipos.js';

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