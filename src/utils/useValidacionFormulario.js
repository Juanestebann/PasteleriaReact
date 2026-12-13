// S4-04: hook compartido por los formularios de login, usuario y contacto.
// Valida cada campo al salir de él (blur) y, desde ese momento, también mientras se escribe.
// Al enviar, valida todo, marca todos los campos y lleva el foco al primer campo con error.
//
// "validar" es la función de utils/validaciones.js que recibe los datos
// y devuelve un objeto { campo: 'mensaje de error' } (vacío si todo está bien).
import { useCallback, useState } from 'react'

export function enfocarPrimerError(errores) {
    const primerCampo = Object.keys(errores).find((campo) => errores[campo])
    if (primerCampo) document.getElementById(primerCampo)?.focus()
}

export function useValidacionFormulario(validar) {
    const [errores, setErrores] = useState({})
    const [tocados, setTocados] = useState({})

    // Vuelve a calcular el error de los campos ya tocados. Así, por ejemplo,
    // "Confirmar contraseña" se actualiza cuando cambia "Contraseña".
    const revisarTocados = useCallback((datos, marcados) => {
        const todos = validar(datos)
        setErrores((actuales) => {
            const siguientes = { ...actuales }
            Object.keys(marcados).forEach((campo) => {
                siguientes[campo] = todos[campo] || ''
            })
            return siguientes
        })
    }, [validar])

    // Al escribir: si el campo aún no se ha tocado, su error se borra;
    // los campos ya tocados (incluido este, si lo estaba) se revisan en vivo
    const alCambiar = useCallback((campo, datos) => {
        if (!tocados[campo]) {
            setErrores((actuales) => ({ ...actuales, [campo]: '' }))
        }
        revisarTocados(datos, tocados)
    }, [tocados, revisarTocados])

    // Al salir del campo: se marca como tocado y se valida
    const alSalir = useCallback((campo, datos) => {
        const marcados = { ...tocados, [campo]: true }
        setTocados(marcados)
        revisarTocados(datos, marcados)
    }, [tocados, revisarTocados])

    // Al enviar: valida todo. Devuelve true si se puede enviar.
    const validarTodo = useCallback((datos) => {
        const todos = validar(datos)
        const marcados = Object.fromEntries(Object.keys(datos).map((campo) => [campo, true]))
        setTocados(marcados)
        setErrores(todos)
        enfocarPrimerError(todos)
        return Object.keys(todos).length === 0
    }, [validar])

    return { errores, setErrores, alCambiar, alSalir, validarTodo }
}