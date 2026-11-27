import { useEffect, useState } from 'react'

// Clave con la que se guarda la respuesta en el navegador. Al ser localStorage,
// se mantiene aunque se recargue la pagina o se cierre el navegador
const CLAVE = 'la-bodega-mayor-de-edad'

// Cartel de mayoria de edad, como el de las paginas de bebidas alcoholicas.
// Tapa todo hasta que la persona confirme que es mayor; si dice que no,
// se le muestra un aviso y no puede seguir navegando
function VerificacionEdad() {
    // Si ya confirmo que es mayor, el cartel no se vuelve a mostrar
    const [aceptado, setAceptado] = useState(() => localStorage.getItem(CLAVE) === 'si')
    const [rechazado, setRechazado] = useState(false)

    // Mientras el cartel esta abierto, no se puede scrollear la pagina de atras
    useEffect(() => {
        if (aceptado) return

        const anterior = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow = anterior
        }
    }, [aceptado])

    function confirmar() {
        localStorage.setItem(CLAVE, 'si')
        setAceptado(true)
    }

    if (aceptado) return null

    return (
        <div className="edad-fondo" role="dialog" aria-modal="true" aria-labelledby="edad-titulo">
            <div className="edad-caja">
                <p className="edad-marca">La Bodega</p>
                <p className="edad-etiqueta">Venta de bebidas alcohólicas</p>

                {rechazado ? (
                    <>
                        <h2 id="edad-titulo">No podés continuar</h2>
                        <p className="edad-texto">
                            Este sitio es solo para mayores de 18 años. Si sos menor,
                            te pedimos que no ingreses.
                        </p>
                        <button
                            type="button"
                            className="boton boton-secundario"
                            onClick={() => setRechazado(false)}>
                            Volver a intentar
                        </button>
                    </>
                ) : (
                    <>
                        <h2 id="edad-titulo">¿Sos mayor de 18 años?</h2>
                        <p className="edad-texto">
                            Para entrar tenés que ser mayor de edad.
                            Beber con moderación.
                        </p>
                        <div className="edad-acciones">
                            <button type="button" className="boton" onClick={confirmar} autoFocus>
                                Sí, soy mayor
                            </button>
                            <button type="button" className="boton boton-secundario" onClick={() => setRechazado(true)}>
                                No
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default VerificacionEdad
