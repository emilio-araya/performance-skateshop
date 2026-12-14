import { createContext, useContext, useEffect, useState } from 'react';
import { crearCuenta, validarCredenciales } from '../services/auth';
import {
    getToken,
    setToken,
    setRefreshToken,
    removeToken,
    getUsuario,
    setUsuario as persistirUsuario,
    removeUsuario,
    getMe,
    refreshToken,
    EVENTO_SESION_EXPIRADA
} from '../services/api';

const SesionContext = createContext(null);

export const ProveedorSesion = ({ children }) => {
    const [usuario, setUsuario] = useState(getUsuario);
    const [token, setEstadoToken] = useState(getToken);

    useEffect(() => {
        const tokenGuardado = getToken();
        if (!tokenGuardado) return;

        let cancelado = false;
        getMe()
            .then((usuarioFresco) => {
                if (!cancelado && usuarioFresco) {
                    persistirUsuario(usuarioFresco);
                    setUsuario(usuarioFresco);
                }
            })
            .catch((err) => {
                if (!cancelado && (err?.status === 401 || err?.status === 403)) {
                    removeToken();
                    removeUsuario();
                    setUsuario(null);
                    setEstadoToken(null);
                }
            });

        const manejarExpirada = () => {
            setUsuario(null);
            setEstadoToken(null);
        };
        window.addEventListener(EVENTO_SESION_EXPIRADA, manejarExpirada);

        return () => {
            cancelado = true;
            window.removeEventListener(EVENTO_SESION_EXPIRADA, manejarExpirada);
        };
    }, []);

    const abrirSiOk = (resultado) => {
        if (resultado.ok) {
            persistirUsuario(resultado.usuario);
            if (resultado.token) {
                setToken(resultado.token);
                setEstadoToken(resultado.token);
            }
            if (resultado.refreshToken) {
                setRefreshToken(resultado.refreshToken);
            }
            setUsuario(resultado.usuario);
        }
        return resultado;
    };

    const iniciarSesion = async (email, password) => {
        const resultado = await validarCredenciales(email, password);
        return abrirSiOk(resultado);
    };

    const registrarse = async (datos) => {
        const resultado = await crearCuenta(datos);
        return abrirSiOk(resultado);
    };

    const cerrarSesion = () => {
        removeToken();
        removeUsuario();
        setUsuario(null);
        setEstadoToken(null);
    };

    const renovarSesion = async () => {
        try {
            const data = await refreshToken();
            if (data?.token) {
                setToken(data.token);
                setEstadoToken(data.token);
            }
            if (data?.refreshToken) {
                setRefreshToken(data.refreshToken);
            }
            if (data?.usuario) {
                persistirUsuario(data.usuario);
                setUsuario(data.usuario);
            }
            return { ok: true };
        } catch {
            cerrarSesion();
            return { ok: false };
        }
    };

    return (
        <SesionContext.Provider value={{ usuario, token, iniciarSesion, registrarse, cerrarSesion, renovarSesion }}>
            {children}
        </SesionContext.Provider>
    );
};

export const useSesion = () => {
    const contexto = useContext(SesionContext);
    return contexto || {
        usuario: getUsuario(),
        token: getToken(),
        iniciarSesion: async () => ({ ok: false }),
        registrarse: async () => ({ ok: false }),
        cerrarSesion: () => {}
    };
};
