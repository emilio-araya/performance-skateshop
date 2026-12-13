package com.performance.skateshop.dto;

import jakarta.validation.constraints.Positive;

public class DetalleBoletaRequestDto {
    private Long productoId;
    private String productoCodigo;

    @Positive(message = "La cantidad debe ser mayor a cero")
    private Integer cantidad;

    public DetalleBoletaRequestDto() {}

    public Long getProductoId() { return productoId; }
    public void setProductoId(Long productoId) { this.productoId = productoId; }

    public String getProductoCodigo() { return productoCodigo; }
    public void setProductoCodigo(String productoCodigo) { this.productoCodigo = productoCodigo; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
}
