package com.example.productmanagement.service;

import com.example.productmanagement.entity.Product;
import com.example.productmanagement.exception.ResourceNotFoundException;
import com.example.productmanagement.repository.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import java.math.BigDecimal;
import java.util.List;

@Service
@Validated
public class ProductService {
    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    public Product getProductById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }

    public Product createProduct(@Valid Product product) {
        product.setProductId(null);
        return repository.save(product);
    }

    public Product updateProduct(Long id, @Valid Product updatedProduct) {
        Product existing = getProductById(id);
        existing.setProductName(updatedProduct.getProductName());
        existing.setCategory(updatedProduct.getCategory());
        existing.setPrice(updatedProduct.getPrice());
        existing.setQuantity(updatedProduct.getQuantity());
        return repository.save(existing);
    }

    public void deleteProduct(Long id) {
        Product existing = getProductById(id);
        repository.delete(existing);
    }

    public List<Product> findByMinimumPrice(BigDecimal minPrice) {
        return repository.findByPriceGreaterThanEqualOrderByPriceAsc(minPrice);
    }

    public List<Product> findByCategory(String category) {
        return repository.findByCategoryIgnoreCaseOrderByProductNameAsc(category);
    }

    public List<Product> findTopStock(int limit) {
        return repository.findAllByOrderByQuantityDesc(PageRequest.of(0, limit));
    }
}
