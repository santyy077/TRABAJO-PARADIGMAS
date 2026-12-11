import type { Tarea } from '../modelos/Tarea.js';
import type { DificultadTarea } from '../modelos/tipos.js';
import { EstrategiaOrdenamiento } from './EstrategiaOrdenamiento.js';

const PESOS_DIFICULTAD: Record<DificultadTarea, number> = {
    Facil: 1,
    Medio: 2,
    Dificil: 3,
};

/**
 * Estrategia para ordenar tareas por nivel de dificultad (Facil, Medio, Dificil).
 */
export class OrdenPorDificultad extends EstrategiaOrdenamiento {
    protected override comparar(a: Tarea, b: Tarea): number {
        return PESOS_DIFICULTAD[a.dificultad] - PESOS_DIFICULTAD[b.dificultad];
    }
}
