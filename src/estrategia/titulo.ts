import type { Tarea } from '../modelos/Tarea.js';
import { EstrategiaOrdenamiento } from './EstrategiaOrdenamiento.js';

/**
 * Estrategia para ordenar tareas alfabeticamente por titulo.
 */
export class OrdenPorTitulo extends EstrategiaOrdenamiento {
    protected override comparar(a: Tarea, b: Tarea): number {
        return a.titulo.toLowerCase().localeCompare(b.titulo.toLowerCase());
    }
}
