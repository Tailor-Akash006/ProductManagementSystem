package com.example.productmanagement.repository;

import com.example.productmanagement.entity.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByPriceGreaterThanEqualOrderByPriceAsc(BigDecimal minPrice);
    List<Product> findByCategoryIgnoreCaseOrderByProductNameAsc(String category);
    List<Product> findAllByOrderByQuantityDesc(Pageable pageable);
}
