import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Foto from './Foto'
import { IconoCarrito, IconoCheck } from './Iconos'
import { useAgregarAlCarrito } from '../hooks/useAgregarAlCarrito'
import { precio } from '../utils/precio'
import { toast } from 'react-toastify'

// Recibe el producto entero en un solo prop. Con seis datos distintos, una
// lista de props sueltos se vuelve larga y hay que repetirla en el catalogo
const CardProduct = ({ producto }) => {
    const tieneDescuento = producto.discountPercentage > 0
    const hayStock = producto.stock > 0
    const agregar = useAgregarAlCarrito()
    // El admin no compra, asi que no ve el boton de agregar
    const esAdmin = useSelector((state) => state.user.rol === 'ADMIN')

    // 'listo' muestra un check un momento despues de agregar
    const [estado, setEstado] = useState('')

    // Agrega una unidad sin tener que entrar al detalle.
    // Si no hay sesion, el hook manda al login
    function handleAgregar() {
        setEstado('agregando')
        agregar(producto.id, 1)
            .then((agregado) => {
                if (!agregado) return
                toast.success('Producto agregado al carrito')
                setEstado('listo')
                setTimeout(() => setEstado(''), 1500)
            })
            .catch((fallo) => {
                setEstado('')
                toast.error(fallo.message)
            })
    }

    return (
        <article className="card">
            {/* Foto y nombre llevan al detalle */}
            <Link to={'/producto/' + producto.id} className="card-enlace">
                <div className="card-foto">
                    <Foto imageId={producto.imageId} alt={producto.name} tamanio={200} />
                    {tieneDescuento && (
                        <span className="etiqueta-descuento card-descuento">-{producto.discountPercentage}%</span>
                    )}
                </div>

                <div className="card-cuerpo">
                    {/* El ? evita reventar si por algun motivo el producto vino sin categoria */}
                    <span className="card-categoria">{producto.category?.description}</span>
                    <h3 className="card-nombre">{producto.name}</h3>
                </div>
            </Link>

            <div className="card-pie">
                <div>
                    {/* El precio tachado solo tiene sentido si hay descuento */}
                    {tieneDescuento && <s className="card-precio-viejo">{precio(producto.price)}</s>}
                    <p className="card-precio">{precio(producto.finalPrice)}</p>
                    {!hayStock && <p className="sin-stock">Sin stock</p>}
                </div>

                {!esAdmin && (
                    <button
                        type="button"
                        className={'card-agregar' + (estado === 'listo' ? ' listo' : '')}
                        onClick={handleAgregar}
                        disabled={!hayStock || estado === 'agregando'}
                        aria-label={estado === 'listo' ? 'Agregado al carrito' : 'Agregar ' + producto.name + ' al carrito'}>
                        {estado === 'listo' ? <IconoCheck tamanio={20} /> : <IconoCarrito tamanio={20} />}
                    </button>
                )}
            </div>

        </article>
    )
}

export default CardProduct
