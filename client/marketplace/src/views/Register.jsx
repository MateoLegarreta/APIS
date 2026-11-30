import { useState, useEffect } from 'react'
import { Navigate, Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register, limpiarError } from '../redux/userSlice'
import { toast } from 'react-toastify'

function Register() {
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [nickname, setNickname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const dispatch = useDispatch();
    const logueado = useSelector((state) => state.user.token !== null);

    // Si vino desde el login con una pagina a la que volver, se la respeta
    const location = useLocation();
    const volverA = location.state?.volverA;

    useEffect(() => {
        dispatch(limpiarError())
    }, [dispatch])

    // Manda los datos al backend. Si sale bien, el backend devuelve un token
    // y el usuario queda con la sesion iniciada, igual que en el login
    function handleRegister() {
        if (!name.trim() || !surname.trim() || !nickname.trim() || !email.trim() || !password || !address.trim()) {
            toast.error('Completá todos los campos');
            return;
        }

        dispatch(register({
            name: name.trim(),
            surname: surname.trim(),
            nickname: nickname.trim(),
            email: email.trim(),
            password,
            address: address.trim()
        }))
            .unwrap()
            .then(() => toast.success('Cuenta creada. ¡Bienvenido!'))
            .catch(error => toast.error(error.message))
    }

    // Con sesion iniciada no se muestra el formulario
    if (logueado) {
        return volverA
            ? <Navigate to={volverA} replace />
            : <Navigate to="/catalogo" replace />;
    }

    return (
        <>
            <h1 className="titulo-seccion">Registrarse</h1>
            <form className="form-caja" onSubmit={(e) => e.preventDefault()}>
                
                <input value={name}
                       type="text"
                       placeholder="Nombre"
                       onChange={(e) => setName(e.target.value)} />
                <input value={surname}
                        type="text"
                       placeholder="Apellido"
                       onChange={(e) => setSurname(e.target.value)} />
                <input value={nickname}
                       placeholder= "Nombre de usuario"
                       onChange={(e) => setNickname(e.target.value)} />
                <input value={email}
                       type="email"
                       placeholder="Email"
                       onChange={(e) => setEmail(e.target.value)} />
                <input value={password}
                       type="password"
                       placeholder="Contraseña"
                       onChange={(e) => setPassword(e.target.value)} />
                <input value={address}
                       type="text"
                       placeholder="Dirección (calle, número, piso, localidad)"
                       autoComplete="street-address"
                       onChange={(e) => setAddress(e.target.value)} />
                <button className="boton" onClick={handleRegister}>
                    Registrarse
                </button>
                <Link to="/login" state={location.state} className="resumen-volver">¿Ya tenés cuenta? Iniciá sesión</Link>
            </form>
        </>
    )
}

export default Register;
