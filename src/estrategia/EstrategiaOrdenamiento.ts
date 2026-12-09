import type { Tarea } from '../modelos/Tarea.js';

export abstract class EstrategiaOrdenamiento {

    public ordenar(tareas: readonly Tarea[]): Tarea[] {

        return [...tareas].sort((a, b) => this.comparar(a, b));
    }

    protected abstract comparar(a: Tarea, b: Tarea): number;

}