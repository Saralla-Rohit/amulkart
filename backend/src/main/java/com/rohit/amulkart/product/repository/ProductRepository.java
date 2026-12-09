package com.rohit.amulkart.product.repository;

import com.rohit.amulkart.product.entity.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrueAndFeedVisibleTrueOrderByTypeAscNameAsc();

    List<Product> findByActiveTrueAndFeaturedTrueOrderByNameAsc();

    List<Product> findByActiveTrueAndTypeOrderByNameAsc(ProductType type);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id=:id")
    Optional<Product> findLockedById(@Param("id") Long id);
}
