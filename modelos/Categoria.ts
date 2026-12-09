import { randomUUID } from 'node:crypto';

/**
 * Representa una categoria de agrupacion de tareas aplicando encapsulamiento (POO).
 */
export class Categoria {
    private readonly _id: string;
    private _nombre: string;
    private _tareas: string[];

    constructor(nombre: string, id?: string) {
        this.validarNombre(nombre);
        this._id = id ?? randomUUID();
        this._nombre = nombre.trim();
        this._tareas = [];
    }

    /**
     * Valida que el nombre de la categoria no este vacio y tenga al menos 3 caracteres.
     */
    private validarNombre(nombre: string): void {
        if (!nombre || nombre.trim().length < 3) {
            throw new Error('El nombre de la categoria debe tener al menos 3 caracteres.');
        }
    }

    /**
     * Asocia el ID de una tarea a la categoia evitando duplicados.
     */
    public agregarTarea(idTarea: string): void {
        if (!this._tareas.includes(idTarea)) {
            this._tareas.push(idTarea);
        }
    }

    /**
     * Desvincula el ID de una tarea de la categoria.
     */
    public eliminarTarea(idTarea: string): void {
        this._tareas = this._tareas.filter((id) => id !== idTarea);
    }

    public get id(): string {
        return this._id;
    }

    public get nombre(): string {
        return this._nombre;
    }

    public get tareas(): string[] {
        return [...this._tareas];
    }
}