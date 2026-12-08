import type { EstadoTarea, DificultadTarea, PrioridadTarea, TareaDTO } from './tipos.js';
import { randomUUID } from 'node:crypto';
/** encapsulamiento  */
export class Tarea {
    private readonly _id: string
    private _titulo: string
    private _descripcion: string | null
    private _estado: EstadoTarea
    private _dificultad: DificultadTarea
    private _prioridad: PrioridadTarea
    private readonly _creacion: string
    private _ultimaEdicion: string | null
    private _vencimiento: string | null
    private _eliminada: boolean
    private _relacionadas: string[]

    constructor(datos: Partial<TareaDTO>) {
        /**validaciones */
        if (!datos.titulo || datos.titulo.trim().length === 0) {
            throw new Error(" El titulo no puede estar vacio");
        }

        if (datos.vencimiento !== undefined && datos.vencimiento !== null && Number.isNaN(Date.parse(datos.vencimiento))) {
            throw new Error(" La fecha de vencimiento no es valida ");
        }



        this._id = datos.id ?? randomUUID();
        this._titulo = datos.titulo.trim();
        this._descripcion = datos.descripcion ? datos.descripcion.trim() : null;
        this._estado = datos.estado ?? 'PENDING';
        this._dificultad = datos.dificultad ?? 'Facil';
        this._prioridad = datos.prioridad ?? 'BAJA';
        this._creacion = datos.creacion ?? new Date().toISOString().slice(0, 10);
        this._ultimaEdicion = datos.ultimaEdicion ?? null;
        this._vencimiento = datos.vencimiento ?? null;
        this._eliminada = datos.eliminada ?? false;
        this._relacionadas = datos.relacionadas ? [...datos.relacionadas] : [];
    }
    /** GETTERS */
    public get id(): string {
        return this._id;
    }

    public get titulo(): string {
        return this._titulo;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get estado(): EstadoTarea {
        return this._estado;
    }

    public get dificultad(): DificultadTarea {
        return this._dificultad;
    }

    public get prioridad(): PrioridadTarea {
        return this._prioridad;
    }

    public get creacion(): string {
        return this._creacion;
    }

    public get ultimaEdicion(): string | null {
        return this._ultimaEdicion;
    }

    public get vencimiento(): string | null {
        return this._vencimiento;
    }

    public get eliminada(): boolean {
        return this._eliminada;
    }

    public get relacionadas(): string[] {
        return [...this._relacionadas];
    }

    /** Actualiza la marca de tiempo deultima edicion a la fecha actual (YYYY-MM-DD).
     */
    private registrarEdicion(): void {
        this._ultimaEdicion = new Date().toISOString().slice(0, 10);
    }

    /**Modifica el titulo de la tarea validando que no quede vacio.
     */
    public actualizarTitulo(nuevoTitulo: string): void {
        if (!nuevoTitulo || nuevoTitulo.trim().length === 0) {
            throw new Error('El nuevo titulo no puede estar vacio.');
        }
        this._titulo = nuevoTitulo.trim();
        this.registrarEdicion();
    }

    /** Modifica la descripcion de la tarea o la limpia si recibe null/vacio.
     */
    public actualizarDescripcion(nuevaDescripcion: string | null): void {
        this._descripcion =
            nuevaDescripcion && nuevaDescripcion.trim().length > 0
                ? nuevaDescripcion.trim()
                : null;
        this.registrarEdicion();
    }

    /** Cambia el estado actual de la tarea.
     */
    public cambiarEstado(nuevoEstado: EstadoTarea): void {
        this._estado = nuevoEstado;
        this.registrarEdicion();
    }

    /**Cambia el nivel de dificultad de la tarea.
     */
    public cambiarDificultad(nuevaDificultad: DificultadTarea): void {
        this._dificultad = nuevaDificultad;
        this.registrarEdicion();
    }

    /**Cambia el nivel de prioridad de la tarea.
     */
    public cambiarPrioridad(nuevaPrioridad: PrioridadTarea): void {
        this._prioridad = nuevaPrioridad;
        this.registrarEdicion();
    }

    /**Actualiza la fecha de vencimiento validando que tenga un formato de fecha real.
     */
    public actualizarVencimiento(nuevoVencimiento: string | null): void {
        if (nuevoVencimiento !== null && Number.isNaN(Date.parse(nuevoVencimiento))) {
            throw new Error('La fecha de vencimiento no es valida.');
        }
        this._vencimiento = nuevoVencimiento;
        this.registrarEdicion();
    }

    /**
     * Realiza una baja logica marcando la tarea como eliminada.
     */
    public marcarComoEliminada(): void {
        this._eliminada = true;
        this.registrarEdicion();
    }

    /**
     * Vincula el UUID de otra tarea evitando autorreferencias y duplicados.
     */
    public vincularTarea(idTareaRelacionada: string): void {
        if (idTareaRelacionada === this._id) {
            throw new Error('Una tarea no puede relacionarse consigo misma.');
        }
        if (!this._relacionadas.includes(idTareaRelacionada)) {
            this._relacionadas.push(idTareaRelacionada);
            this.registrarEdicion();
        }
    }

    public toJSON(): TareaDTO {

        return {
            id: this._id,
            titulo: this._titulo,
            descripcion: this._descripcion,
            estado: this._estado,
            dificultad: this._dificultad,
            prioridad: this._prioridad,
            creacion: this._creacion,
            ultimaEdicion: this._ultimaEdicion,
            vencimiento: this._vencimiento,
            eliminada: this._eliminada,
            relacionadas: [...this._relacionadas],
        };
    }

    public static fromJSON(dto: TareaDTO): Tarea {
        return new Tarea(dto);
    }



}

