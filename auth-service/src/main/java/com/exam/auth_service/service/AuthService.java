package com.exam.auth_service.service;

import com.exam.auth_service.dto.LoginRequest;
import com.exam.auth_service.dto.RegisterRequest;
import com.exam.auth_service.entity.User;
import com.exam.auth_service.repository.UserRepository;
import com.exam.auth_service.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(
            UserRepository repo,
            PasswordEncoder encoder,
            JwtService jwt) {

        this.repo = repo;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public String register(RegisterRequest r) {

        if (repo.existsByEmail(r.getEmail())) {
            return "Email already registered";
        }

        User u = new User(
                r.getName(),
                r.getEmail(),
                encoder.encode(r.getPassword()),
                "STUDENT"
        );

        repo.save(u);

        return "Registration successful";
    }

    public String login(LoginRequest r) {

        User u = repo.findByEmail(r.getEmail())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"));

        if (!encoder.matches(
                r.getPassword(),
                u.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password");
        }

        return jwt.generateToken(
                u.getEmail(),
                u.getRole()
        );
    }
}