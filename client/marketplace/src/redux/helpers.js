import axios from 'axios'

export function conToken(getState) {
    return { headers: { Authorization: `Bearer ${getState().user.token}` } }
}


// Traduce un error de axios a un mensaje para el usuario. No se llama desde los
// slices: la usa el interceptor de abajo, una sola vez para toda la app
function errorAMensaje(error) {
    // Sin response el servidor nunca contesto: esta caido o no hay red.
    // Es el unico caso que el backend no puede informar
    if (!error.response) return new Error('No se pudo conectar con el servidor')

    const status = error.response.status

    // Cada excepcion del backend ya trae su mensaje en castellano, y
    // application.properties lo incluye en la respuesta: se usa ese, asi hay
    // una sola fuente de verdad para los textos
    const delBackend = error.response.data?.message

    // El 403 de Spring Security no pasa por nuestras excepciones: no trae mensaje
    const mensaje = delBackend
        ?? (status === 403 ? 'Tu sesion expiró, por favor inicia sesión nuevamente' : 'Error ' + status)

    const traducido = new Error(mensaje)
    // El codigo se conserva para que una operacion pueda poner su propio mensaje
    // cuando el del backend no aplica a su contexto (ver conMensaje)
    traducido.status = status
    return traducido
}


// Se llama una vez al arrancar la app. Desde aca cualquier error de axios llega
// a los thunks ya traducido, asi que los thunks no necesitan try/catch:
// createAsyncThunk los atrapa solo y dispara su accion "rejected"
export function configurarAxios() {
    axios.interceptors.response.use(
        (respuesta) => respuesta,
        (error) => Promise.reject(errorAMensaje(error)),
    )
}


// Para las pocas operaciones donde el mensaje del backend no sirve, porque la
// misma excepcion significa otra cosa en ese contexto
export function conMensaje(error, mensajes) {
    return mensajes[error.status] ? new Error(mensajes[error.status]) : error
}
