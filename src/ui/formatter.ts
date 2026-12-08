import type { DificultadTarea, EstadoTarea } from "../modelos/tipos.js";

export function formatearDificultad(dificultad: DificultadTarea | string | number): string {
    const diff = String(dificultad).toLocaleLowerCase().trim();

    switch (diff) {
        case '1':
        case 'facil':
        case 'FACIL':
        case 'fácil':
            return '★☆☆ (Facil)';

        case '2':
        case 'medio':
        case 'MEDIO':
            return '★★☆ (Media)';

        case '3':
        case 'dificil':
        case 'DIFICIL':
        case 'difícil':
            return '★★★ (Difícil)';
        default:
            return '★☆☆ (Fácil)';
    }
}

export function formatearEstado(texto: string): EstadoTarea {
    const estado = String(texto).toLowerCase().trim();

    switch (estado) {
        case '1':
        case 'p':
        case 'pendiente':
        case 'pending':
            return 'PENDING';

        case '2':
        case 'e':
        case 'en curso':
        case 'in-progress':
        case 'in_progress':
        case 'in progress':
            return 'IN_PROGRESS';

        case '3':
        case 't':
        case 'terminada':
        case 'finished':
        case 'completada':
            return 'FINISHED';

        case '4':
        case 'c':
        case 'cancelada':
        case 'canceled':
            return 'CANCELED';

        default:
            return 'PENDING';
    }



}
