import rl from 'readline-sync';
import { Tarea } from './modelos/Tarea.js';
import type { CriterioOrden, DificultadTarea, EstadoTarea, PrioridadTarea } from './modelos/tipos.js';
import { RepositorioTareas } from './persistencia/RepositorioTareas.js';
import {
    agregarTareaFunc,
    buscarTareaPorTituloFunc,
    calcularEstadisticasFunc,
    filtrarTareasPorEstadoFunc,
    obtenerTareasActivasFunc,
    obtenerTareasPorVencerFunc,
    obtenerTareasPrioridadAltaFunc,
    obtenerTareasVencidasFunc,
} from './funcional/gestorTareas.js';
import type { EstrategiaOrdenamiento } from './estrategia/EstrategiaOrdenamiento.js';
import { OrdenPorTitulo } from './estrategia/titulo.js';
import { OrdenPorVencimiento } from './estrategia/fechaVencimiento.js';
import { OrdenPorCreacion } from './estrategia/fechaCreacion.js';
import { OrdenPorDificultad } from './estrategia/dificultad.js';
import {
    mostrarMenuPrincipal,
    mostrarMenuVertareas,
    mostrarDetallesTarea,
    mostrarMenuOrdenar,
    mostrarMenuConsultas,
} from './ui/menu.js';
import {
    formatearDificultad,
    formatearEstadoLegible,
    formatearPrioridad,
} from './ui/formatter.js';

const LINEA_DOBLE = '========================================';
const LINEA_SIMPLE = '----------------------------------------';

const repositorio = new RepositorioTareas('task.json');
let tareas: Tarea[] = [];

const MAPA_DIFICULTAD: Record<string, DificultadTarea> = {
    '1': 'Facil',
    'f': 'Facil',
    'facil': 'Facil',
    '2': 'Medio',
    'm': 'Medio',
    'medio': 'Medio',
    'media': 'Medio',
    '3': 'Dificil',
    'd': 'Dificil',
    'dificil': 'Dificil',
};

const MAPA_ESTADO: Record<string, EstadoTarea> = {
    '1': 'PENDING',
    'p': 'PENDING',
    'pendiente': 'PENDING',
    'pending': 'PENDING',
    '2': 'IN_PROGRESS',
    'e': 'IN_PROGRESS',
    'en curso': 'IN_PROGRESS',
    'in-progress': 'IN_PROGRESS',
    'in_progress': 'IN_PROGRESS',
    'in progress': 'IN_PROGRESS',
    '3': 'FINISHED',
    't': 'FINISHED',
    'terminada': 'FINISHED',
    'finished': 'FINISHED',
    'completada': 'FINISHED',
    '4': 'CANCELED',
    'c': 'CANCELED',
    'cancelada': 'CANCELED',
    'canceled': 'CANCELED',
};

const MAPA_PRIORIDAD: Record<string, PrioridadTarea> = {
    '1': 'BAJA',
    'b': 'BAJA',
    'baja': 'BAJA',
    '2': 'MEDIA',
    'm': 'MEDIA',
    'media': 'MEDIA',
    '3': 'ALTA',
    'a': 'ALTA',
    'alta': 'ALTA',
};

function imprimirEncabezado(titulo: string): void {
    console.log(`\n${LINEA_DOBLE}\n  ${titulo.toUpperCase()}\n${LINEA_DOBLE}`);
}

function construirBarra(porcentaje: number): string {
    const llenos = Math.round((porcentaje / 100) * 10);
    return `[${'#'.repeat(llenos)}${'-'.repeat(10 - llenos)}]`;
}

function esFechaValida(fecha: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
    const partes = fecha.split('-');
    const anio = Number(partes[0]);
    const mes = Number(partes[1]);
    const dia = Number(partes[2]);
    const date = new Date(Date.UTC(anio, mes - 1, dia));
    return (
        date.getUTCFullYear() === anio &&
        date.getUTCMonth() === mes - 1 &&
        date.getUTCDate() === dia
    );
}

function pedirOpcionDeMapa<T>(
    pregunta: string,
    mapa: Record<string, T>,
    mensajeError: string,
    permitirVacio: boolean,
): T | null {
    while (true) {
        const entrada = rl.question(pregunta).trim().toLowerCase();
        if (permitirVacio && entrada === '') return null;
        const valor = mapa[entrada];
        if (valor !== undefined) return valor;
        console.log(mensajeError);
    }
}

function pedirFechaVencimiento(pregunta: string, permitirBorrar: boolean): string | null | undefined {
    while (true) {
        const entrada = rl.question(pregunta);
        if (permitirBorrar && entrada === ' ') return null;
        const limpia = entrada.trim();
        if (limpia === '') return undefined;
        if (esFechaValida(limpia)) return limpia;
        console.log('Fecha invalida. Usa el formato YYYY-MM-DD (ej: 2026-12-31).');
    }
}

async function guardarTareas(): Promise<boolean> {
    try {
        await repositorio.guardar(tareas);
        return true;
    } catch {
        console.log('No se pudieron guardar los cambios en el archivo.');
        return false;
    }
}

function buscarEnListado(listado: readonly Tarea[], entrada: string): Tarea | undefined {
    const limpia = entrada.trim();
    if (!limpia) return undefined;

    if (/^\d+$/.test(limpia)) {
        const indice = Number(limpia) - 1;
        if (indice >= 0 && indice < listado.length) {
            return listado[indice];
        }
    }

    return listado.find((t) => t.id === limpia);
}

async function manejarEdicion(tarea: Tarea): Promise<void> {
    imprimirEncabezado('Modo Edicion');
    console.log('  (Presiona ENTER para mantener o un ESPACIO para borrar)\n');

    const nuevoTitulo = rl.question(`  Titulo actual [${tarea.titulo}]: `);
    if (nuevoTitulo.trim() !== '') {
        tarea.actualizarTitulo(nuevoTitulo);
    }

    const descActual = tarea.descripcion ?? 'Sin descripcion';
    const nuevaDesc = rl.question(`  Descripcion actual [${descActual}]: `);
    if (nuevaDesc === ' ') tarea.actualizarDescripcion(null);
    else if (nuevaDesc.trim() !== '') tarea.actualizarDescripcion(nuevaDesc);

    const nuevoEstado = pedirOpcionDeMapa(
        `  Estado actual [${formatearEstadoLegible(tarea.estado)}] (1.Pendiente 2.En Curso 3.Terminada 4.Cancelada): `,
        MAPA_ESTADO,
        '  Estado no valido. Ingresa 1, 2, 3 o 4 (o ENTER para mantener).',
        true,
    );
    if (nuevoEstado !== null) tarea.cambiarEstado(nuevoEstado);

    const nuevaDif = pedirOpcionDeMapa(
        `  Dificultad actual [${tarea.dificultad}] (1.Facil 2.Medio 3.Dificil): `,
        MAPA_DIFICULTAD,
        '  Dificultad no valida. Ingresa 1, 2 o 3 (o ENTER para mantener).',
        true,
    );
    if (nuevaDif !== null) tarea.cambiarDificultad(nuevaDif);

    const nuevaPrioridad = pedirOpcionDeMapa(
        `  Prioridad actual [${formatearPrioridad(tarea.prioridad)}] (1.Baja 2.Media 3.Alta): `,
        MAPA_PRIORIDAD,
        '  Prioridad no valida. Ingresa 1, 2 o 3 (o ENTER para mantener).',
        true,
    );
    if (nuevaPrioridad !== null) tarea.cambiarPrioridad(nuevaPrioridad);

    const vencActual = tarea.vencimiento ?? 'Sin vencimiento';
    const nuevoVenc = pedirFechaVencimiento(
        `  Vencimiento actual [${vencActual}] YYYY-MM-DD (ESPACIO para borrar): `,
        true,
    );
    if (nuevoVenc !== undefined) tarea.actualizarVencimiento(nuevoVenc);

    if (await guardarTareas()) {
        console.log('\n  Tarea actualizada con exito.');
    }
}

async function manejarVincularTarea(tarea: Tarea): Promise<void> {
    const candidatas = obtenerTareasActivasFunc(tareas).filter(
        (t) => t.id !== tarea.id && !tarea.relacionadas.includes(t.id),
    );
    if (candidatas.length === 0) {
        console.log('\nNo hay otras tareas disponibles para vincular.');
        return;
    }

    imprimirEncabezado('Vincular Tarea Relacionada');
    candidatas.forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.titulo} (${formatearEstadoLegible(t.estado)})`);
    });
    console.log(LINEA_SIMPLE);

    const seleccion = rl.question('  Ingresa el numero de la tarea a vincular (0 para cancelar): ');
    if (seleccion.trim() === '0') return;

    const relacionada = buscarEnListado(candidatas, seleccion);
    if (!relacionada) {
        console.log('Tarea no encontrada.');
        return;
    }

    try {
        tarea.vincularTarea(relacionada.id);
        if (await guardarTareas()) {
            console.log(`\nTarea vinculada con "${relacionada.titulo}".`);
        }
    } catch (error: unknown) {
        const mensaje = error instanceof Error ? error.message : 'Error al vincular tarea.';
        console.log(mensaje);
    }
}

async function mostrarDetalleYAcciones(tarea: Tarea): Promise<void> {
    while (true) {
        mostrarDetallesTarea(tarea, formatearDificultad(tarea.dificultad));

        if (tarea.relacionadas.length > 0) {
            const nombresRelacionadas = tarea.relacionadas.map((idRel) => {
                const encontrada = tareas.find((t) => t.id === idRel);
                return encontrada ? encontrada.titulo : idRel;
            });
            console.log(`  Relacionadas   : ${nombresRelacionadas.join(', ')}`);
            console.log(LINEA_DOBLE);
        }

        console.log('  [E] Editar   [D] Eliminar   [R] Vincular tarea   [0] Volver');
        const accion = rl.question('  Elige una accion: ').trim().toLowerCase();

        if (accion === '0') return;

        if (accion === 'e') {
            await manejarEdicion(tarea);
        } else if (accion === 'd') {
            const confirmar = rl.question('Eliminar esta tarea? (S/N): ').trim().toLowerCase();
            if (confirmar === 's') {
                tarea.marcarComoEliminada();
                if (await guardarTareas()) {
                    console.log('\nTarea eliminada.');
                }
                return;
            }
        } else if (accion === 'r') {
            await manejarVincularTarea(tarea);
        } else {
            console.log('Opcion no valida.');
        }
    }
}

async function mostrarListado(obtenerListado: () => readonly Tarea[], titulo: string): Promise<void> {
    while (true) {
        const listado = obtenerListado();
        imprimirEncabezado(`${titulo} (${listado.length})`);

        if (listado.length === 0) {
            console.log('  No hay tareas para mostrar.');
            console.log(LINEA_DOBLE);
            return;
        }

        listado.forEach((t, i) => {
            const vence = t.vencimiento ? ` | Vence: ${t.vencimiento}` : '';
            console.log(`  ${i + 1}. ${t.titulo}`);
            console.log(
                `     Estado: ${formatearEstadoLegible(t.estado)} | Dificultad: ${formatearDificultad(t.dificultad)} | Prioridad: ${formatearPrioridad(t.prioridad)}${vence}`,
            );
            if (i < listado.length - 1) {
                console.log(`  ${LINEA_SIMPLE}`);
            }
        });
        console.log(LINEA_DOBLE);

        const opcion = rl.question('  Ingresa el numero de la tarea para ver detalles (0 para volver): ');
        if (opcion.trim() === '0') return;

        const tareaEncontrada = buscarEnListado(listado, opcion);
        if (tareaEncontrada) {
            await mostrarDetalleYAcciones(tareaEncontrada);
        } else {
            console.log('Numero de tarea no encontrado.');
        }
    }
}

async function flujoVerTareas(): Promise<void> {
    while (true) {
        mostrarMenuVertareas();
        const opcion = rl.question('Elige una opcion: ').trim();

        switch (opcion) {
            case '1':
                await mostrarListado(() => obtenerTareasActivasFunc(tareas), 'Todas las Tareas');
                break;
            case '2':
                await mostrarListado(() => filtrarTareasPorEstadoFunc(tareas, 'PENDING'), 'Tareas Pendientes');
                break;
            case '3':
                await mostrarListado(() => filtrarTareasPorEstadoFunc(tareas, 'IN_PROGRESS'), 'Tareas en Progreso');
                break;
            case '4':
                await mostrarListado(() => filtrarTareasPorEstadoFunc(tareas, 'FINISHED'), 'Tareas Completadas');
                break;
            case '0':
                return;
            default:
                console.log('Opcion no valida.');
        }
    }
}

async function flujoAgregarTarea(): Promise<void> {
    imprimirEncabezado('Agregar Nueva Tarea');

    let titulo = '';
    while (!titulo.trim()) {
        titulo = rl.question('  Titulo (Obligatorio): ');
        if (!titulo.trim()) console.log('  El titulo no puede estar vacio.');
    }

    const descripcion = rl.question('  Descripcion (Opcional): ');

    const estado = pedirOpcionDeMapa(
        '  Estado (1.Pendiente 2.En Curso 3.Terminada 4.Cancelada) [Defecto: Pendiente]: ',
        MAPA_ESTADO,
        '  Estado no valido. Ingresa 1, 2, 3 o 4 (o ENTER para Pendiente).',
        true,
    ) ?? 'PENDING';

    const dificultad = pedirOpcionDeMapa(
        '  Dificultad (1.Facil 2.Medio 3.Dificil) [Defecto: Facil]: ',
        MAPA_DIFICULTAD,
        '  Dificultad no valida. Ingresa 1, 2 o 3 (o ENTER para Facil).',
        true,
    ) ?? 'Facil';

    const prioridad = pedirOpcionDeMapa(
        '  Prioridad (1.Baja 2.Media 3.Alta) [Defecto: Baja]: ',
        MAPA_PRIORIDAD,
        '  Prioridad no valida. Ingresa 1, 2 o 3 (o ENTER para Baja).',
        true,
    ) ?? 'BAJA';

    const vencimiento = pedirFechaVencimiento('  Vencimiento YYYY-MM-DD (Opcional): ', false) ?? null;

    try {
        const nuevaTarea = new Tarea({
            titulo,
            descripcion: descripcion.trim() || null,
            dificultad,
            prioridad,
            vencimiento,
            estado,
        });
        tareas = agregarTareaFunc(tareas, nuevaTarea);
        if (await guardarTareas()) {
            console.log('\n  Tarea guardada correctamente.');
        }
    } catch (error: unknown) {
        const mensaje = error instanceof Error ? error.message : 'Error al crear la tarea.';
        console.log(`  ${mensaje}`);
    }
}

async function flujoOrdenar(): Promise<void> {
    mostrarMenuOrdenar();
    const opcion = rl.question('Elige una opcion: ').trim();
    const estrategias: Record<string, { nombre: CriterioOrden; estrategia: EstrategiaOrdenamiento }> = {
        '1': { nombre: 'TITULO', estrategia: new OrdenPorTitulo() },
        '2': { nombre: 'VENCIMIENTO', estrategia: new OrdenPorVencimiento() },
        '3': { nombre: 'CREACION', estrategia: new OrdenPorCreacion() },
        '4': { nombre: 'DIFICULTAD', estrategia: new OrdenPorDificultad() },
    };

    const elegida = estrategias[opcion];
    if (elegida) {
        await mostrarListado(
            () => elegida.estrategia.ordenar(obtenerTareasActivasFunc(tareas)),
            `Tareas ordenadas por ${elegida.nombre}`,
        );
    } else if (opcion !== '0') {
        console.log('Opcion no valida.');
    }
}

function mostrarEstadisticas(): void {
    const estadisticas = calcularEstadisticasFunc(tareas);
    imprimirEncabezado('Estadisticas');
    console.log(`  Total de tareas activas: ${estadisticas.total}`);

    console.log('\n  Por estado:');
    for (const estado of Object.keys(estadisticas.porEstado) as EstadoTarea[]) {
        const dato = estadisticas.porEstado[estado];
        const etiqueta = formatearEstadoLegible(estado).padEnd(11, ' ');
        console.log(
            `    ${etiqueta}: ${String(dato.cantidad).padStart(2, ' ')}  ${construirBarra(dato.porcentaje)} ${dato.porcentaje}%`,
        );
    }

    console.log('\n  Por dificultad:');
    for (const dificultad of ['Facil', 'Medio', 'Dificil'] as DificultadTarea[]) {
        const dato = estadisticas.porDificultad[dificultad];
        const etiqueta = dificultad.padEnd(11, ' ');
        console.log(
            `    ${etiqueta}: ${String(dato.cantidad).padStart(2, ' ')}  ${construirBarra(dato.porcentaje)} ${dato.porcentaje}%`,
        );
    }
    console.log(LINEA_DOBLE);
}

async function flujoConsultas(): Promise<void> {
    while (true) {
        mostrarMenuConsultas();
        const opcion = rl.question('Elige una opcion: ').trim();

        switch (opcion) {
            case '1':
                await mostrarListado(() => obtenerTareasVencidasFunc(tareas), 'Tareas Vencidas');
                break;
            case '2':
                await mostrarListado(() => obtenerTareasPorVencerFunc(tareas), 'Tareas que Vencen en 7 Dias');
                break;
            case '3': {
                const estado = pedirOpcionDeMapa(
                    'Estado (1.Pendiente 2.En Curso 3.Terminada 4.Cancelada): ',
                    MAPA_ESTADO,
                    'Estado no valido. Ingresa 1, 2, 3 o 4.',
                    false,
                );
                if (estado !== null) {
                    await mostrarListado(
                        () => filtrarTareasPorEstadoFunc(tareas, estado),
                        `Consulta por Estado: ${formatearEstadoLegible(estado)}`,
                    );
                }
                break;
            }
            case '4': {
                const dificultad = pedirOpcionDeMapa(
                    'Dificultad (1.Facil 2.Medio 3.Dificil): ',
                    MAPA_DIFICULTAD,
                    'Dificultad no valida. Ingresa 1, 2 o 3.',
                    false,
                );
                if (dificultad !== null) {
                    await mostrarListado(
                        () => obtenerTareasActivasFunc(tareas).filter((t) => t.dificultad === dificultad),
                        `Consulta por Dificultad (${dificultad})`,
                    );
                }
                break;
            }
            case '5':
                await mostrarListado(
                    () => obtenerTareasPrioridadAltaFunc(tareas),
                    'Tareas con Prioridad Alta',
                );
                break;
            case '0':
                return;
            default:
                console.log('Opcion no valida.');
        }
    }
}

async function iniciarApp(): Promise<void> {
    tareas = await repositorio.cargar();

    let corriendo = true;
    while (corriendo) {
        mostrarMenuPrincipal();
        const opcion = rl.question('Elige una opcion: ').trim();

        switch (opcion) {
            case '1':
                await flujoVerTareas();
                break;
            case '2': {
                const query = rl.question('\nIngresa una palabra para buscar: ');
                await mostrarListado(
                    () => buscarTareaPorTituloFunc(tareas, query),
                    `Resultados para: "${query}"`,
                );
                break;
            }
            case '3':
                await flujoAgregarTarea();
                break;
            case '4':
                await flujoOrdenar();
                break;
            case '5':
                mostrarEstadisticas();
                break;
            case '6':
                await flujoConsultas();
                break;
            case '0':
                console.log('Saliendo de la app.');
                corriendo = false;
                break;
            default:
                console.log('Opcion no valida. Intenta de nuevo.');
        }
    }
}

iniciarApp().catch((error: unknown) => {
    console.error('Error inesperado en la aplicacion:', error);
});
