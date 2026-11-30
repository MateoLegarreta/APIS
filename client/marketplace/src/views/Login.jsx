import { useState, useEffect } from 'react'
import { Navigate, Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, limpiarError } from '../redux/userSlice'
import { toast, Zoom } from 'react-toastify'
import { IconoCheck } from '../components/Iconos'

// Contenido del cartel de bienvenida que se muestra en el centro al iniciar sesion.
// Los estilos estan en App.css (clases bienvenida-...)
function Bienvenida() {
    return (
        <div className="bienvenida">
            <span className="bienvenida-icono"><IconoCheck tamanio={34} /></span>
            <p className="bienvenida-titulo">¡Sesión iniciada!</p>
            <span className="bienvenida-linea" />
            <p className="bienvenida-texto">Bienvenido a La Bodega</p>
        </div>
    )
}

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();
    const logueado = useSelector((state) => state.user.token !== null);
    const { loading } = useSelector((state) => state.user);

    // Si llego aca porque quiso agregar al carrito sin sesion, viene un aviso
    // y la pagina a la que hay que devolverlo despues de entrar
    const location = useLocation();
    const aviso = location.state?.aviso;
    const volverA = location.state?.volverA;

    // Si quedo un error de antes (por ejemplo del registro) no se muestra aca
    useEffect(() => {
        dispatch(limpiarError())
    }, [dispatch])

    // Pide el token al backend. Si las credenciales estan bien, el slice lo
    // guarda y la pantalla se redirige sola al catalogo. Se avisa con un toast
    // desde la promesa (asi no reaparece un error viejo del store): el de exito
    // sale en el centro de la pantalla y el de error arriba a la derecha
    function handleLogin() {
        dispatch(login({ email: email.trim(), password }))
            .unwrap()
            .then(() => toast.success(<Bienvenida />, {
                position: 'top-center',     // unico toast al centro: los demas salen arriba a la derecha
                autoClose: 2500,
                transition: Zoom,           // aparece agrandandose en vez de caer desde arriba
                icon: false,                // el icono propio va dentro del cartel
                closeButton: false,
                className: 'toast-bienvenida',
            }))
            .catch(error => toast.error(error.message))
    }

    // Con sesion iniciada no se muestra el formulario: vuelve a donde estaba
    // o, si entro directo al login, va al catalogo
    if (logueado) {
        return volverA
            ? <Navigate to={volverA} replace />
            : <Navigate to="/catalogo" replace />;
    }

    return (
        <>
            <h1 className="titulo-seccion">Iniciar sesión</h1>
            <form className="form-caja" onSubmit={(e) => e.preventDefault()}>
                {aviso && <p className="aviso">{aviso}</p>}
                <input value={email}
                       type="email"
                       placeholder="Email"
                       onChange={(e) => setEmail(e.target.value)} />
                <input value={password}
                       type="password"
                       placeholder="Contraseña"
                       onChange={(e) => setPassword(e.target.value)} />
                <button className="boton" onClick={handleLogin} disabled={loading}>
                    {loading ? 'Entrando...' : 'Entrar'}
                </button>
                <Link to="/register" state={location.state} className="resumen-volver">¿No tenés cuenta? Registrate</Link>
            </form>
        </>
    )
}

export default Login;
