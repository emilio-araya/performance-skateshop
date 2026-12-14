package com.performance.skateshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Petición para renovar el token de acceso")
public class RefreshRequestDto {

    @Schema(description = "Refresh token entregado por login, register o un refresh anterior")
    private String refreshToken;

    public RefreshRequestDto() {}

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
}
