package com.rohit.amulkart.user.repository;

import com.rohit.amulkart.user.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByMobileNumber(String mobile);

    List<User> findByAccountStatus(AccountStatus status);

    long countByRole(Role role);

    long countByAccountStatus(AccountStatus status);
}
