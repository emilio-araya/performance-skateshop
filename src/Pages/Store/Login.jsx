import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/Contexto_sesion';
import Campo from '../../components/Campo';

const LOGIN_INICIAL = { email: '', password: '' };
const REGISTRO_INICIAL = { run: '', nombre: '', apellidos: '', email: '', password: '' };

const CAMPOS_LOGIN = [
    { name: 'email', label: 'Correo Electrónico', type: 'email', placeholder: 'ejemplo@correo.cl', autoComplete: 'email' },
    { name: 'password', label: 'Contraseña', type: 'password', placeholder: '••••••••', autoComplete: 'current-password' }
];

const CAMPOS_REGISTRO = [
    { name: 'run', label: 'RUN (Sin puntos ni guión)', placeholder: '123456789' },
    { name: 'nombre', label: 'Nombre', placeholder: 'Tu nombre', autoComplete: 'given-name' },
    { name: 'apellidos', label: 'Apellidos', placeholder: 'Tus apellidos', autoComplete: 'family-name' },
    { name: 'email', label: 'Correo Electrónico', type: 'email', placeholder: 'ejemplo@correo.cl', autoComplete: 'email' },
    { name: 'password', label: 'Contraseña', type: 'password', placeholder: 'Mínimo 6 caracteres', minLength: 6, autoComplete: 'new-password' }
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const RUN_REGEX = /^\d{7,8}[0-9kK]$/;

const Formulario = ({ campos, valores, errores = {}, onChange, onSubmit, gap, textoBoton }) => (
    <form onSubmit={onSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap }}>
        {campos.map((campo) => (
            <Campo
                key={campo.name}
                {...campo}
                value={valores[campo.name] || ''}
                error={errores[campo.name]}
                onChange={onChange}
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
    const [erroresCampo, setErroresCampo] = useState({});
    const [loginForm, setLoginForm] = useState(LOGIN_INICIAL);
    const [regForm, setRegForm] = useState(REGISTRO_INICIAL);

    const cambiarModo = (nuevoModo) => {
        setModo(nuevoModo);
        setError('');
        setErroresCampo({});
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
        const nuevosErrores = {};
        if (!EMAIL_REGEX.test((loginForm.email || '').trim())) {
            nuevosErrores.email = 'Ingresa un correo con formato y dominio válido (ej: nombre@dominio.cl).';
        }
        if (!loginForm.password) {
            nuevosErrores.password = 'Ingresa tu contraseña.';
        }
        if (Object.keys(nuevosErrores).length > 0) {
            setErroresCampo(nuevosErrores);
            return;
        }
        setErroresCampo({});
        const res = await iniciarSesion(loginForm.email, loginForm.password);
        if (res.ok) {
            irSegunRol(res.usuario);
        } else {
            setError(res.error);
        }
    };

    const handleRegistro = async (e) => {
        e.preventDefault();
        setError('');
        const nuevosErrores = {};
        const runLimpio = (regForm.run || '').replace(/[.\-\s]/g, '').trim();
        if (!RUN_REGEX.test(runLimpio)) {
            nuevosErrores.run = 'Ingresa un RUN válido sin puntos ni guión (8 a 9 caracteres, ej: 12345678K).';
        }
        if (!(regForm.nombre || '').trim()) {
            nuevosErrores.nombre = 'El nombre es obligatorio.';
        }
        if (!(regForm.apellidos || '').trim()) {
            nuevosErrores.apellidos = 'Los apellidos son obligatorios.';
        }
        if (!EMAIL_REGEX.test((regForm.email || '').trim())) {
            nuevosErrores.email = 'Ingresa un correo con formato y dominio válido (ej: nombre@dominio.cl).';
        }
        if (!regForm.password || regForm.password.length < 6) {
            nuevosErrores.password = 'La contraseña debe tener al menos 6 caracteres.';
        }
        if (Object.keys(nuevosErrores).length > 0) {
            setErroresCampo(nuevosErrores);
            return;
        }
        setErroresCampo({});
        const res = await registrarse({ ...regForm, run: runLimpio });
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
                            errores={erroresCampo}
                            onChange={(e) => setLoginForm({ ...loginForm, [e.target.name]: e.target.value })}
                            onSubmit={handleLogin}
                            gap="20px"
                            textoBoton="Ingresar"
                        />
                    ) : (
                        <Formulario
                            campos={CAMPOS_REGISTRO}
                            valores={regForm}
                            errores={erroresCampo}
                            onChange={(e) => setRegForm({ ...regForm, [e.target.name]: e.target.value })}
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
