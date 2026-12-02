import {EstadoTarea, DificultadTarea, PrioridadTarea,TareaDTO} from '.\ tipos.js' ;
import 'randomUUID';

export class Tarea {
    private readonly _id : string 
    private _titulo : string
    private _descripcion : string | null
    private _estado : EstadoTarea
    private _dificultad: DificultadTarea
    private _prioridad: PrioridadTarea
    private readonly _creacion: string
   private  _ultimaEdicion: string | null
    private _vencimiento: string | null
    private _eliminada: boolean
    private _relacionadas: string[]
}
