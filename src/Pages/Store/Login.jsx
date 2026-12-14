import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/Contexto_sesion';
import Campo from '../../components/Campo';
import { REGIONES, comunasDe } from '../../data/regiones';
import { validarRegistro, limpiarRun, DOMINIOS_PERMITIDOS } from '../../utils/validaciones';

const LOGIN_INICIAL = { email: '', password: '' };
const REGISTRO_INICIAL = { run: '', nombre: '', apellidos: '', email: '', password: '', region: '', comuna: '' };

const CAMPOS_LOGIN = [
    { name: 'email', label: 'Correo Electrónico', type: 'email', placeholder: 'ejemplo@correo.cl', autoComplete: 'email' },
    { name: 'password', label: 'Contraseña', type: 'password', placeholder: '••••••••', autoComplete: 'current-password' }
];

const CAMPOS_REGISTRO = [
    { name: 'run', label: 'RUN (Sin puntos ni guión)', placeholder: '123456785', maxLength: 12 },
    { name: 'nombre', label: 'Nombre', placeholder: 'Tu nombre', autoComplete: 'given-name' },
    { name: 'apellidos', label: 'Apellidos', placeholder: 'Tus apellidos', autoComplete: 'family-name' },
    { name: 'email', label: 'Correo Electrónico', type: 'email', placeholder: `ejemplo@${DOMINIOS_PERMITIDOS[0]}`, autoComplete: 'email' },
    { name: 'password', label: 'Contraseña', type: 'password', placeholder: 'Mínimo 6 caracteres', autoComplete: 'new-password' },
    { name: 'region', label: 'Región', type: 'select', placeholder: 'Selecciona una región' },
    { name: 'comuna', label: 'Comuna', type: 'select', placeholder: 'Selecciona una comuna' }
];

const NOMBRES_REGIONES = REGIONES.map((r) => r.nombre);

const Formulario = ({ campos, valores, onChange, onBlur, onSubmit, gap, textoBoton, errores = {}, opciones = {} }) => (
    <form onSubmit={onSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap }}>
        {campos.map((campo) => (
            <Campo
                key={campo.name}
                {...campo}
                value={valores[campo.name] || ''}
                onChange={onChange}
                onBlur={onBlur}
                error={errores[campo.name]}
                opciones={opciones[campo.name]}
            />
        ))}
        <button type="submit" className="btn-main w-100">{textoBoton}</button>
    </form>
);

const Login = () => {
    const navigate = useNavigate();
    const { iniciarSesion, registrarse } = useSesion();
    const [modo, setModo] = useState('login');
    const [error, setError] = useState('');
    const [loginForm, setLoginForm] = useState(LOGIN_INICIAL);
    const [regForm, setRegForm] = useState(REGISTRO_INICIAL);
    const [regErrores, setRegErrores] = useState({});

    const cambiarModo = (nuevoModo) => {
        setModo(nuevoModo);
        setError('');
        setRegErrores({});
    };

    const irSegunRol = (usr) => {
        const rol = usr?.rol?.toUpperCase?.() || usr?.rol;
        if (rol === 'ADMINISTRADOR' || rol === 'ADMIN' || rol === 'VENDEDOR') {
            navigate('/admin');
        } else {
            navigate('/');
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        const res = await iniciarSesion(loginForm.email, loginForm.password);
        if (res.ok) {
            irSegunRol(res.usuario);
        } else {
            setError(res.error);
        }
    };

    const cambiarRegistro = (e) => {
        const { name, value } = e.target;
        const nuevo = { ...regForm, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) };
        setRegForm(nuevo);
        if (regErrores[name] || (name === 'region' && regErrores.comuna)) {
            const errores = validarRegistro(nuevo, REGIONES);
            setRegErrores((prev) => {
                const siguiente = { ...prev, [name]: errores[name] };
                if (name === 'region') siguiente.comuna = undefined;
                return siguiente;
            });
        }
    };

    const validarAlSalir = (e) => {
        const { name } = e.target;
        const errores = validarRegistro(regForm, REGIONES);
        setRegErrores((prev) => ({ ...prev, [name]: errores[name] }));
    };

    const handleRegistro = async (e) => {
        e.preventDefault();
        setError('');
        const errores = validarRegistro(regForm, REGIONES);
        setRegErrores(errores);
        if (Object.keys(errores).length > 0) return;
        const res = await registrarse({ ...regForm, run: limpiarRun(regForm.run) });
        if (!res.ok) {
            setError(res.error);
            return;
        }
        irSegunRol(res.usuario);
    };

    return (
        <main className="login-page">
            <div className="container login-container">
                <div className="form-container">
                    <div className="login-tabs">
                        <button
                            type="button"
                            className={`user-tab-btn ${modo === 'login' ? 'active' : ''}`}
                            onClick={() => cambiarModo('login')}
                        >
                            Iniciar Sesión
                        </button>
                        <button
                            type="button"
                            className={`user-tab-btn ${modo === 'registro' ? 'active' : ''}`}
                            onClick={() => cambiarModo('registro')}
                        >
                            Crear Cuenta
                        </button>
                    </div>

                    {error && <div className="alert-box alert-error" role="alert">{error}</div>}

                    {modo === 'login' ? (
                        <Formulario
                            campos={CAMPOS_LOGIN}
                            valores={loginForm}
                            onChange={(e) => setLoginForm({ ...loginForm, [e.target.name]: e.target.value })}
                            onSubmit={handleLogin}
                            gap="20px"
                            textoBoton="Ingresar"
                        />
                    ) : (
                        <Formulario
                            campos={CAMPOS_REGISTRO}
                            valores={regForm}
                            onChange={cambiarRegistro}
                            onBlur={validarAlSalir}
                            errores={regErrores}
                            opciones={{ region: NOMBRES_REGIONES, comuna: comunasDe(regForm.region) }}
                            onSubmit={handleRegistro}
                            gap="15px"
                            textoBoton="Registrarme"
                        />
                    )}
                </div>
            </div>
        </main>
    );
};

export default Login;
