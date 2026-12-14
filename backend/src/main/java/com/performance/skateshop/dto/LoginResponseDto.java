package com.performance.skateshop.dto;

import com.performance.skateshop.model.Usuario;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Respuesta de autenticación (login, register y refresh). La password del
 * usuario nunca se serializa: Usuario la marca como WRITE_ONLY.
 */
@Schema(description = "Tokens JWT y datos del usuario autenticado")
public class LoginResponseDto {

    @Schema(description = "Token de acceso. Enviar como 'Authorization: Bearer <token>'")
    private final String token;

    @Schema(description = "Token de renovación. Usar en POST /api/v1/auth/refresh cuando el token de acceso expire")
    private final String refreshToken;

    @Schema(description = "Segundos de vigencia del token de acceso", example = "7200")
    private final long expiraEn;

    private final Usuario usuario;

    public LoginResponseDto(String token, String refreshToken, long expiraEn, Usuario usuario) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.expiraEn = expiraEn;
        this.usuario = usuario;
    }

    public String getToken() { return token; }
    public String getRefreshToken() { return refreshToken; }
    public long getExpiraEn() { return expiraEn; }
    public Usuario getUsuario() { return usuario; }
}
