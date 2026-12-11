import type { Tarea } from '../modelos/Tarea.js';

export function mostrarMenuPrincipal(): void {
    console.log(`
         MENU PRINCIPAL
        1: Ver Mis Tareas
        2: Buscar Tarea
        3: Agregar Tarea
        4: Ordenar Tareas
        5: Ver Estadisticas
        6: Consultas
        0: Salir
    `);
}

export function mostrarMenuVertareas(): void {
    console.log(`
        
         VER MIS TAREAS
       
        1: Ver Todas las Tareas
        2: Ver Tareas Pendientes
        3: Ver Tareas en Progreso
        4: Ver Tareas Completadas
        0: Volver al Menu Principal
    `);
}

export function mostrarMenuOrdenar(): void {
    console.log(`
      
        ORDENAR TAREAS

        1: Titulo
        2: Fecha de Vencimiento
        3: Fecha de Creacion
        4: Dificultad
        0: Volver
    `);
}

export function mostrarMenuConsultas(): void {
    console.log(` 
     CONSULTAS
       
        1: Tareas Vencidas
        2: Tareas por Vencer (7 dias)
        3: Por Estado
        4: Por Dificultad
        5: Tareas Prioridad Alta
        0: Volver
    `);
}

export function mostrarDetallesTarea(tarea: Tarea, dificultadFormateada: string): void {
    console.log(`
       DETALLES DE LA TAREA
 
        titulo: ${tarea.titulo}
        descripcion: ${tarea.descripcion ?? 'Sin descripcion'}
        Estado: ${tarea.estado}
        dificultad: ${dificultadFormateada}
        creacion: ${tarea.creacion}
        ultimaEdicion: ${tarea.ultimaEdicion ?? 'Sin ediciones'}
        vencimiento: ${tarea.vencimiento || 'No tiene vencimiento'}
    `);
}
