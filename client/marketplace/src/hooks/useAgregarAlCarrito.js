import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'
import { addToCart } from '../redux/cartSlice'

// Agregar al carrito se usa en dos lugares (la tarjeta del catalogo y el
// detalle), y en los dos hay que hacer lo mismo: si no hay sesion, mandar al
// login con un aviso, y si la hay, despachar addToCart.
// Un hook propio (una funcion que empieza con "use" y usa otros hooks) deja
// escribir eso una sola vez
export function useAgregarAlCarrito() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const logueado = useSelector((state) => state.user.token !== null)
    const esAdmin = useSelector((state) => state.user.rol === 'ADMIN')

    // Devuelve una promesa: la pantalla decide que mostrar si sale bien o mal.
    // Si no hay sesion devuelve false y no hace el pedido
    return function agregar(productId, quantity = 1) {
        if (!logueado) {
            // volverA: al iniciar sesion, el login devuelve al usuario aca
            navigate('/login', {
                state: {
                    aviso: 'Iniciá sesión para agregar productos al carrito.',
                    volverA: location.pathname + location.search,
                },
            })
            return Promise.resolve(false)
        }

        // El admin no compra: administra. La barra no le muestra el carrito, asi
        // que si pudiera agregar le quedarian productos en un carrito que no puede
        // ver. Las pantallas ya le esconden el boton; esto es el respaldo
        if (esAdmin) return Promise.resolve(false)

        return dispatch(addToCart({ productId, quantity })).unwrap().then(() => true)
    }
}
