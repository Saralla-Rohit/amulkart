package com.rohit.amulkart.config;

import com.rohit.amulkart.user.entity.*;
import com.rohit.amulkart.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminBootstrap {
    @Bean
    CommandLineRunner bootstrapAdmin(UserRepository users, PasswordEncoder encoder,
            @Value("${app.bootstrap-admin.username:}") String username,
            @Value("${app.bootstrap-admin.password:}") String password,
            @Value("${app.bootstrap-admin.full-name:}") String name,
            @Value("${app.bootstrap-admin.mobile-number:}") String mobile) {
        return args -> {
            if (username.isBlank() && password.isBlank() && name.isBlank() && mobile.isBlank())
                return;
            if (username.isBlank() || password.isBlank() || name.isBlank() || mobile.isBlank())
                throw new IllegalStateException("Set all APP_ADMIN_* values to bootstrap the first admin");
            if (!users.existsByUsername(username)) {
                if (users.existsByMobileNumber(mobile))
                    throw new IllegalStateException("Bootstrap admin mobile number already exists");
                User u = new User();
                u.setUsername(username);
                u.setPassword(encoder.encode(password));
                u.setFullName(name);
                u.setMobileNumber(mobile);
                u.setRole(Role.ADMIN);
                u.setAccountStatus(AccountStatus.APPROVED);
                u.setActive(true);
                users.save(u);
            }
        };
    }
}