package com.example.productmanagement.controller;

import com.example.productmanagement.entity.Product;
import com.example.productmanagement.service.ProductService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/products")
@Validated
public class ProductController {
    private final ProductService service;

    public ProductController(ProductService service) { this.service = service; }

    @GetMapping
    public List<Product> getAllProducts() { return service.getAllProducts(); }

    @GetMapping("/{id}")
    public Product getProduct(@PathVariable Long id) { return service.getProductById(id); }

    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createProduct(product));
    }

    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Long id, @Valid @RequestBody Product product) {
        return service.updateProduct(id, product);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        service.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/price")
    public List<Product> reportByPrice(
            @RequestParam @DecimalMin(value = "0.00", inclusive = true, message = "minPrice must be 0 or greater") BigDecimal minPrice) {
        return service.findByMinimumPrice(minPrice);
    }

    @GetMapping("/reports/category")
    public List<Product> reportByCategory(@RequestParam @NotBlank(message = "category is required") String category) {
        return service.findByCategory(category.trim());
    }

    @GetMapping("/reports/top-stock")
    public List<Product> reportTopStock(@RequestParam(defaultValue = "5") @Min(1) @Max(100) int limit) {
        return service.findTopStock(limit);
    }

    @ExceptionHandler(jakarta.validation.ConstraintViolationException.class)
    public ResponseEntity<Map<String, String>> handleConstraintViolation(jakarta.validation.ConstraintViolationException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }
}
