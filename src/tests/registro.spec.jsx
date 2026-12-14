import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../Pages/Store/Login';
import { validarRun, validarCorreo, validarComuna, validarRegistro, limpiarRun, calcularDv } from '../utils/validaciones';
import { REGIONES, comunasDe } from '../data/regiones';

describe('Validaciones de registro (utils/validaciones)', () => {
    it('acepta RUN válidos con o sin puntos y guion, también con K', () => {
        expect(validarRun('123456785')).toBe('');
        expect(validarRun('12.345.678-5')).toBe('');
        expect(validarRun('11111111-1')).toBe('');
        expect(validarRun('1000005k')).toBe('');
    });

    it('rechaza RUN vacío, con formato incorrecto o con dígito verificador erróneo', () => {
        expect(validarRun('')).toMatch(/obligatorio/);
        expect(validarRun('12ab')).toMatch(/entre 8 y 9/);
        expect(validarRun('123456789')).toMatch(/dígito verificador/);
    });

    it('limpia el RUN y calcula el dígito verificador', () => {
        expect(limpiarRun('12.345.678-k')).toBe('12345678K');
        expect(calcularDv('12345678')).toBe('5');
        expect(calcularDv('1000005')).toBe('K');
    });

    it('solo acepta correos de los dominios permitidos', () => {
        expect(validarCorreo('alumno@duoc.cl')).toBe('');
        expect(validarCorreo('profe@profesor.duoc.cl')).toBe('');
        expect(validarCorreo('Ana@Gmail.com')).toBe('');
        expect(validarCorreo('ana@hotmail.com')).toMatch(/Solo se aceptan/);
        expect(validarCorreo('sin-arroba')).toMatch(/formato/);
        expect(validarCorreo('')).toMatch(/obligatorio/);
    });

    it('exige que la comuna pertenezca a la región', () => {
        expect(validarComuna('Maipú', 'Región Metropolitana de Santiago', REGIONES)).toBe('');
        expect(validarComuna('Temuco', 'Región Metropolitana de Santiago', REGIONES)).toMatch(/no pertenece/);
        expect(validarComuna('', 'Maule', REGIONES)).toMatch(/Selecciona una comuna/);
    });

    it('validarRegistro devuelve solo los campos con error', () => {
        const errores = validarRegistro({ run: '123456785', nombre: 'Ana', apellidos: '', email: 'ana@gmail.com', password: '123', region: '', comuna: '' }, REGIONES);
        expect(Object.keys(errores).sort()).toEqual(['apellidos', 'comuna', 'password', 'region']);
    });

    it('incluye las 16 regiones de Chile', () => {
        expect(REGIONES).toHaveLength(16);
        expect(comunasDe('Valparaíso')).toContain('Viña del Mar');
        expect(comunasDe('No existe')).toEqual([]);
    });
});

describe('Formulario de registro (Login.jsx)', () => {
    beforeEach(() => localStorage.clear());

    const abrirRegistro = () => {
        render(<MemoryRouter><Login /></MemoryRouter>);
        fireEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }));
    };

    it('muestra un mensaje junto a cada campo con error al enviar vacío', () => {
        abrirRegistro();
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));

        const run = screen.getByLabelText('RUN (Sin puntos ni guión)');
        expect(run.getAttribute('aria-invalid')).toBe('true');
        expect(document.getElementById(run.getAttribute('aria-describedby')).textContent).toMatch(/RUN es obligatorio/);
        expect(screen.getByText('Selecciona una región.')).toBeTruthy();
        expect(screen.getByText('Selecciona una comuna.')).toBeTruthy();
        expect(screen.getByText('El correo es obligatorio.')).toBeTruthy();
    });

    it('valida el RUN al salir del campo y quita el error al corregirlo', () => {
        abrirRegistro();
        const run = screen.getByLabelText('RUN (Sin puntos ni guión)');
        fireEvent.change(run, { target: { value: '123456789' } });
        fireEvent.blur(run);
        expect(screen.getByText(/dígito verificador no coincide/)).toBeTruthy();

        fireEvent.change(run, { target: { value: '123456785' } });
        expect(screen.queryByText(/dígito verificador no coincide/)).toBeNull();
    });

    it('rechaza un dominio de correo no permitido', () => {
        abrirRegistro();
        const correo = screen.getByLabelText('Correo Electrónico');
        fireEvent.change(correo, { target: { value: 'ana@hotmail.com' } });
        fireEvent.blur(correo);
        expect(screen.getByText(/Solo se aceptan correos/)).toBeTruthy();
    });

    it('las comunas dependen de la región y se reinician al cambiarla', () => {
        abrirRegistro();
        const region = screen.getByLabelText('Región');
        const comuna = screen.getByLabelText('Comuna');
        expect(comuna.options).toHaveLength(1); // solo "Selecciona una comuna"

        fireEvent.change(region, { target: { value: 'La Araucanía' } });
        expect([...comuna.options].map((o) => o.value)).toContain('Temuco');
        fireEvent.change(comuna, { target: { value: 'Temuco' } });
        expect(comuna.value).toBe('Temuco');

        fireEvent.change(region, { target: { value: 'Maule' } });
        expect(comuna.value).toBe('');
        expect([...comuna.options].map((o) => o.value)).not.toContain('Temuco');
    });
});
