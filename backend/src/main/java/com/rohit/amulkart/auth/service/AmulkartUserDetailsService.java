package com.rohit.amulkart.auth.service;

import com.rohit.amulkart.user.repository.UserRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import java.util.List;
import org.springframework.security.core.userdetails.User;
@Service
public class AmulkartUserDetailsService implements UserDetailsService {
    private final UserRepository users;

    public AmulkartUserDetailsService(UserRepository users) {
        this.users = users;
    }

    public UserDetails loadUserByUsername(String username) {
        var u = users.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException("Account not found"));
        boolean enabled = u.isActive()
                && (u.getRole().name().equals("ADMIN") || u.getAccountStatus().name().equals("APPROVED"));
        return new User(u.getUsername(), u.getPassword(), enabled, true,
                true, true, List.of(new SimpleGrantedAuthority("ROLE_" + u.getRole().name())));
    }
}