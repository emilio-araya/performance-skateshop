package com.performance.skateshop.service;

import com.performance.skateshop.model.Categoria;
import com.performance.skateshop.model.Producto;
import com.performance.skateshop.repository.CategoriaRepository;
import com.performance.skateshop.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(ProductoRepository productoRepository, CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Producto> buscarPorId(Long id) {
        return productoRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<Producto> buscarPorCodigo(String codigo) {
        return productoRepository.findByCodigo(codigo);
    }

    @Transactional(readOnly = true)
    public List<Producto> buscarPorCategoria(String categoriaNombre) {
        return productoRepository.findByCategoriaNombreIgnoreCase(categoriaNombre);
    }

    @Transactional(readOnly = true)
    public List<Producto> listarOfertas() {
        return productoRepository.findByOfertaTrue();
    }

    @Transactional(readOnly = true)
    public List<Producto> listarCriticos(Integer limiteStock) {
        if (limiteStock != null) {
            return productoRepository.findByStockLessThanEqual(limiteStock);
        }
        return productoRepository.findAll().stream()
                .filter(p -> p.getStock() <= (p.getStockCritico() != null ? p.getStockCritico() : 5))
                .toList();
    }

    public Producto guardar(Producto producto) {
        if (producto.getCategoria() == null || producto.getCategoria().getId() == null) {
            throw new IllegalArgumentException("La categoría del producto es obligatoria");
        }
        Categoria categoria = categoriaRepository.findById(producto.getCategoria().getId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría no encontrada con ID: " + producto.getCategoria().getId()));
        producto.setCategoria(categoria);
        if (producto.getStockCritico() == null) {
            producto.setStockCritico(5);
        }
        if (producto.getOferta() == null) {
            producto.setOferta(false);
        }
        return productoRepository.save(producto);
    }

    public Producto actualizar(Long id, Producto prod) {
        return productoRepository.findById(id)
                .map(existente -> {
                    existente.setNombre(prod.getNombre());
                    if (prod.getCodigo() != null && !prod.getCodigo().isBlank()) {
                        existente.setCodigo(prod.getCodigo().trim());
                    }
                    if (prod.getDescripcion() != null) {
                        existente.setDescripcion(prod.getDescripcion());
                    }
                    existente.setPrecio(prod.getPrecio());
                    existente.setStock(prod.getStock());
                    if (prod.getStockCritico() != null) {
                        existente.setStockCritico(prod.getStockCritico());
                    }
                    if (prod.getImagen() != null) {
                        existente.setImagen(prod.getImagen());
                    }
                    if (prod.getOferta() != null) {
                        existente.setOferta(prod.getOferta());
                    }

                    if (prod.getCategoria() != null && prod.getCategoria().getId() != null) {
                        Categoria cat = categoriaRepository.findById(prod.getCategoria().getId())
                                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría no encontrada con ID: " + prod.getCategoria().getId()));
                        existente.setCategoria(cat);
                    }
                    return productoRepository.save(existente);
                })
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con ID: " + id));
    }

    public Producto reponerStock(Long id, Integer cantidad) {
        int unidades = (cantidad != null) ? cantidad : 1;
        if (unidades <= 0) {
            throw new IllegalArgumentException("La cantidad a reponer debe ser mayor a cero");
        }
        Producto producto = productoRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con ID: " + id));
        producto.setStock(producto.getStock() + unidades);
        return productoRepository.save(producto);
    }

    public void eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new RecursoNoEncontradoException("Producto no encontrado con ID: " + id);
        }
        productoRepository.deleteById(id);
    }
}
