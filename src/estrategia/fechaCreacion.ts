import type { Tarea } from '../modelos/Tarea.js';
import { EstrategiaOrdenamiento } from './EstrategiaOrdenamiento.js';

/**
 * Estrategia para ordenar tareas por fecha de creacion (de mas antigua a mas reciente).
 */
export class OrdenPorCreacion extends EstrategiaOrdenamiento {
    protected override comparar(a: Tarea, b: Tarea): number {
        return a.creacion.localeCompare(b.creacion);
    }
}
