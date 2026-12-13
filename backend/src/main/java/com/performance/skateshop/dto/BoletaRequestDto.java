package com.performance.skateshop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class BoletaRequestDto {
    private Long usuarioId;

    @NotBlank(message = "El nombre del cliente es obligatorio")
    private String nombre;

    @NotBlank(message = "El correo del cliente es obligatorio")
    @Email(message = "El correo del cliente debe ser válido")
    private String correo;

    @NotBlank(message = "La dirección de envío es obligatoria")
    private String direccion;

    @NotEmpty(message = "La boleta debe incluir al menos un producto")
    @Valid
    private List<DetalleBoletaRequestDto> items;

    public BoletaRequestDto() {}

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public List<DetalleBoletaRequestDto> getItems() { return items; }
    public void setItems(List<DetalleBoletaRequestDto> items) { this.items = items; }
}
