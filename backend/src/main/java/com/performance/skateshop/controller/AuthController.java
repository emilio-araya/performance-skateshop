package com.performance.skateshop.controller;

import com.performance.skateshop.dto.LoginRequestDto;
import com.performance.skateshop.dto.LoginResponseDto;
import com.performance.skateshop.dto.RefreshRequestDto;
import com.performance.skateshop.dto.RegistroRequestDto;
import com.performance.skateshop.model.Rol;
import com.performance.skateshop.model.Usuario;
import com.performance.skateshop.security.JwtService;
import com.performance.skateshop.security.UsuarioPrincipal;
import com.performance.skateshop.service.UsuarioService;
import io.jsonwebtoken.JwtException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión y registro con JWT")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioService usuarioService;
    private final JwtService jwtService;

    public AuthController(AuthenticationManager authenticationManager,
                          UsuarioService usuarioService,
                          JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.usuarioService = usuarioService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión y obtener un token JWT")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequestDto request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciales incorrectas o usuario no registrado."));
        }

        Usuario usuario = usuarioService.buscarPorEmail(request.getEmail())
                .orElseThrow(() -> new IllegalStateException("Usuario autenticado no encontrado"));

        return ResponseEntity.ok(emitirRespuestaAuth(usuario));
    }

    @PostMapping("/register")
    @Operation(summary = "Registrar un nuevo cliente y obtener su token JWT")
    public ResponseEntity<?> register(@Valid @RequestBody RegistroRequestDto request) {
        if (usuarioService.buscarPorEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Este correo electrónico ya se encuentra registrado."));
        }

        Usuario usuario = new Usuario();
        usuario.setRun(request.getRun());
        usuario.setNombre(request.getNombre());
        usuario.setApellidos(request.getApellidos());
        usuario.setEmail(request.getEmail());
        usuario.setPassword(request.getPassword());
        usuario.setRegion(request.getRegion());
        usuario.setComuna(request.getComuna());
        usuario.setDireccion(request.getDireccion());
        usuario.setRol(Rol.CLIENTE);

        Usuario creado = usuarioService.guardar(usuario);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(emitirRespuestaAuth(creado));
    }

    @GetMapping("/me")
    @Operation(summary = "Obtener perfil del usuario autenticado a partir del token JWT")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sesión válida"),
            @ApiResponse(responseCode = "401", description = "Token ausente, inválido o expirado")
    })
    public ResponseEntity<Usuario> me(Authentication authentication) {
        UsuarioPrincipal principal = (UsuarioPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(principal.getUsuario());
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar token JWT usando refreshToken en el cuerpo o Bearer token vigente")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Token renovado"),
            @ApiResponse(responseCode = "401", description = "Token ausente, inválido o expirado")
    })
    public ResponseEntity<?> refresh(@RequestBody(required = false) RefreshRequestDto body,
                                     Authentication authentication) {
        if (body != null && body.getRefreshToken() != null && !body.getRefreshToken().isBlank()) {
            try {
                String email = jwtService.extraerEmailDeRefresh(body.getRefreshToken());
                Usuario usuario = usuarioService.buscarPorEmail(email)
                        .orElseThrow(() -> new JwtException("Usuario no encontrado"));
                return ResponseEntity.ok(emitirRespuestaAuth(usuario));
            } catch (JwtException | IllegalArgumentException e) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Refresh token inválido o expirado."));
            }
        }

        if (authentication != null && authentication.getPrincipal() instanceof UsuarioPrincipal principal) {
            return ResponseEntity.ok(emitirRespuestaAuth(principal.getUsuario()));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "No autenticado o refresh token ausente."));
    }

    private LoginResponseDto emitirRespuestaAuth(Usuario usuario) {
        return new LoginResponseDto(
                jwtService.generarToken(usuario),
                jwtService.generarRefreshToken(usuario),
                jwtService.getExpirationSeconds(),
                usuario
        );
    }
}
