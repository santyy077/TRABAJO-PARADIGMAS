import { readFile, writeFile } from 'node:fs/promises';
import { Tarea } from '../modelos/Tarea.js';
import type { TareaDTO } from '../modelos/tipos.js';

/**
 * Gestiona la persistencia asincrónica de tareas en formato JSON.
 */
export class RepositorioTareas {
    private readonly rutaArchivo: string;

    constructor(rutaArchivo: string = 'task.json') {
        this.rutaArchivo = rutaArchivo;
    }

    /**
     * Serializa y guarda de forma asincrónica el listado de tareas en el archivo JSON.
     */
    public async guardar(tareas: readonly Tarea[]): Promise<void> {
        try {
            const dtos: TareaDTO[] = tareas.map((t) => t.toJSON());
            const datosJSON = JSON.stringify(dtos, null, 2);
            await writeFile(this.rutaArchivo, datosJSON, 'utf-8');
        } catch (error) {
            console.error('Error al guardar las tareas:', error);
            throw error;
        }
    }

    /**
     * Lee el archivo JSON de forma asincrónica y reconstruye las instancias de Tarea.
     * Si el archivo aún no existe, devuelve un arreglo vacío.
     */
    public async cargar(): Promise<Tarea[]> {
        try {
            const datosJSON = await readFile(this.rutaArchivo, 'utf-8');
            const parsed: unknown = JSON.parse(datosJSON);

            if (!Array.isArray(parsed)) {
                return [];
            }


            return parsed.map((dto: TareaDTO) => Tarea.fromJSON(dto));
        } catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                (error as { code: string }).code === 'ENOENT'
            ) {
                return [];
            }
            console.error('Error al cargar las tareas:', error);
            return [];
        }
    }
}