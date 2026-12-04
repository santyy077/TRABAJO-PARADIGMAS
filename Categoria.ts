export class Categoria {
private _id: string;
private _nombre: string;
private _tareas: string[];
constructor (id: string, nombre: string){
this.validarNombre(nombre);
this._id = id;
this._nombre = nombre;
this._tareas = [];
}
private validarNombre(nombre: string): void {
if(!nombre || nombre.trim().length < 3) {
throw new Error("El nombre de la categoria debe tener al menos 3 caracteres.");
}
}
public agregarTarea(idTarea: string ): void {
this._tareas.push(idTarea);
}
public eliminarTarea(idTarea: string): void {
this._tareas = this._tareas.filter(id => id !== idTarea);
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