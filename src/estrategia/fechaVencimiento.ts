import type { Tarea } from '../modelos/Tarea.js';
import { EstrategiaOrdenamiento } from './EstrategiaOrdenamiento.js';

/**
 * Estrategia para ordenar tareas por fecha de vencimiento (las sin fecha quedan al final).
 */
export class OrdenPorVencimiento extends EstrategiaOrdenamiento {
    protected override comparar(a: Tarea, b: Tarea): number {
        const fechaA = a.vencimiento ? Date.parse(a.vencimiento) : Infinity;
        const fechaB = b.vencimiento ? Date.parse(b.vencimiento) : Infinity;

        if (fechaA === fechaB) return 0;
        return fechaA - fechaB;
    }
}