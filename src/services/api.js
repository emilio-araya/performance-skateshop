// Base API configuration
export const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:8080/api/v1';

const CLAVE_TOKEN = 'auth_token';
const CLAVE_REFRESH = 'auth_refresh_token';
const CLAVE_SESION = 'usuario_logueado';

export const EVENTO_SESION_EXPIRADA = 'sesion-expirada';

export const getToken = () => {
    try {
        return localStorage.getItem(CLAVE_TOKEN) || null;
    } catch {
        return null;
    }
};

export const setToken = (token) => {
    try {
        if (token) {
            localStorage.setItem(CLAVE_TOKEN, token);
        } else {
            localStorage.removeItem(CLAVE_TOKEN);
        }
    } catch {}
};

export const getRefreshToken = () => {
    try {
        return localStorage.getItem(CLAVE_REFRESH) || null;
    } catch {
        return null;
    }
};

export const setRefreshToken = (refreshToken) => {
    try {
        if (refreshToken) {
            localStorage.setItem(CLAVE_REFRESH, refreshToken);
        } else {
            localStorage.removeItem(CLAVE_REFRESH);
        }
    } catch {}
};

export const removeToken = () => {
    try {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_REFRESH);
    } catch {}
};

export const getUsuario = () => {
    try {
        const raw = localStorage.getItem(CLAVE_SESION);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const setUsuario = (usuario) => {
    try {
        if (usuario) {
            localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
        } else {
            localStorage.removeItem(CLAVE_SESION);
        }
    } catch {}
};

export const removeUsuario = () => {
    try {
        localStorage.removeItem(CLAVE_SESION);
    } catch {}
};

const construirUrl = (endpoint) => (endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`);

let renovacionEnCurso = null;
const esEndpointDeAuth = (endpoint) => /\/auth\/(login|register|refresh)/.test(endpoint);

export async function refrescarToken() {
    const rt = getRefreshToken();
    if (!rt) return false;
    if (!renovacionEnCurso) {
        renovacionEnCurso = (async () => {
            try {
                const res = await fetch(construirUrl('/auth/refresh'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken: rt })
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                setToken(data.token);
                if (data.refreshToken) setRefreshToken(data.refreshToken);
                if (data.usuario) setUsuario(data.usuario);
                return true;
            } catch {
                removeToken();
                removeUsuario();
                try {
                    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
                } catch {}
                return false;
            } finally {
                renovacionEnCurso = null;
            }
        })();
    }
    return renovacionEnCurso;
}

export async function apiFetch(endpoint, options = {}, reintento = true) {
    const url = construirUrl(endpoint);

    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    const token = getToken();
    if (token && !headers.Authorization && !headers.authorization) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
        ...options,
        headers
    });

    if (res.status === 401 && reintento && token && !esEndpointDeAuth(endpoint) && getRefreshToken()) {
        const renovado = await refrescarToken();
        if (renovado) {
            const { Authorization: _viejo, authorization: _viejo2, ...resto } = options.headers || {};
            return apiFetch(endpoint, { ...options, headers: resto }, false);
        }
    }

    if (!res.ok) {
        if (res.status === 401 && !esEndpointDeAuth(endpoint)) {
            removeToken();
            removeUsuario();
            try {
                window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
            } catch {}
        }
        let errorData = null;
        try {
            errorData = await res.json();
        } catch {
            try {
                errorData = { error: await res.text() };
            } catch {
                errorData = { error: res.statusText };
            }
        }
        const errorMsg = errorData?.error || errorData?.mensaje || errorData?.message || `HTTP ${res.status}`;
        const err = new Error(errorMsg);
        err.status = res.status;
        err.data = errorData;
        throw err;
    }

    if (res.status === 204) {
        return null;
    }

    return res.json();
}

// --- AUTENTICACIÓN ---
export const login = async (email, password) => {
    return apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
};

export const register = async ({ run, nombre, apellidos, email, password, region, comuna, direccion }) => {
    return apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ run, nombre, apellidos, email, password, region, comuna, direccion })
    });
};

export const getMe = async () => {
    return apiFetch('/auth/me');
};

export const refreshToken = async (rt = getRefreshToken()) => {
    return apiFetch('/auth/refresh', {
        method: 'POST',
        body: rt ? JSON.stringify({ refreshToken: rt }) : undefined
    });
};

// --- PRODUCTOS ---
export const getProductos = async () => {
    return apiFetch('/productos');
};

export const getProductoPorId = async (id) => {
    return apiFetch(`/productos/${id}`);
};

export const getProductosPorCategoria = async (cat) => {
    return apiFetch(`/productos?categoria=${encodeURIComponent(cat)}`);
};

export const getProductosOfertas = async () => {
    return apiFetch('/productos/ofertas');
};

export const getProductosCriticos = async (limite = 5) => {
    return apiFetch(`/productos/criticos?limite=${limite}`);
};

export const crearProducto = async (producto) => {
    return apiFetch('/productos', {
        method: 'POST',
        body: JSON.stringify(producto)
    });
};

export const actualizarProducto = async (id, producto) => {
    return apiFetch(`/productos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(producto)
    });
};

export const eliminarProducto = async (id) => {
    return apiFetch(`/productos/${id}`, {
        method: 'DELETE'
    });
};

export const reponerStock = async (id, cantidad = 1) => {
    return apiFetch(`/productos/${id}/reponer-stock?cantidad=${cantidad}`, {
        method: 'PATCH'
    });
};

// --- CATEGORÍAS ---
export const getCategorias = async () => {
    return apiFetch('/categorias');
};

export const crearCategoria = async (nombre) => {
    return apiFetch('/categorias', {
        method: 'POST',
        body: JSON.stringify(typeof nombre === 'string' ? { nombre } : nombre)
    });
};

export const actualizarCategoria = async (id, nombre) => {
    return apiFetch(`/categorias/${id}`, {
        method: 'PUT',
        body: JSON.stringify(typeof nombre === 'string' ? { nombre } : nombre)
    });
};

export const eliminarCategoria = async (id) => {
    return apiFetch(`/categorias/${id}`, {
        method: 'DELETE'
    });
};

// --- BOLETAS / COMPRAS ---
export const crearBoleta = async (boletaDto) => {
    return apiFetch('/boletas', {
        method: 'POST',
        body: JSON.stringify(boletaDto)
    });
};

export const getBoletas = async () => {
    return apiFetch('/boletas');
};

export const getMisBoletas = async () => {
    return apiFetch('/boletas/mias');
};

// --- USUARIOS ---
export const getUsuarios = async () => {
    return apiFetch('/usuarios');
};

export const crearUsuario = async (usuario) => {
    return apiFetch('/usuarios', {
        method: 'POST',
        body: JSON.stringify(usuario)
    });
};

export const actualizarUsuario = async (id, usuario) => {
    return apiFetch(`/usuarios/${id}`, {
        method: 'PUT',
        body: JSON.stringify(usuario)
    });
};

export const eliminarUsuario = async (id) => {
    return apiFetch(`/usuarios/${id}`, {
        method: 'DELETE'
    });
};
