package com.exam.api_gateway.security;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class JwtGatewayFilter
        implements GlobalFilter, Ordered {

    private final JwtService jwt;

    public JwtGatewayFilter(JwtService jwt) {
        this.jwt = jwt;
    }

    @Override
    public Mono<Void> filter(
            ServerWebExchange exchange,
            GatewayFilterChain chain) {

        String path = exchange.getRequest()
                .getURI()
                .getPath();

        if (path.equals("/auth/login") ||
                path.equals("/auth/register")) {

            return chain.filter(exchange);
        }

        String header = exchange.getRequest()
                .getHeaders()
                .getFirst(HttpHeaders.AUTHORIZATION);

        if (header == null ||
                !header.startsWith("Bearer ")) {

            exchange.getResponse()
                    .setStatusCode(
                            HttpStatus.UNAUTHORIZED);

            return exchange.getResponse()
                    .setComplete();
        }

        String token = header.substring(7);

        try {

            String role = jwt.getRole(token);

            if (path.startsWith("/admin/") &&
                    !"ADMIN".equals(role)) {

                exchange.getResponse()
                        .setStatusCode(
                                HttpStatus.FORBIDDEN);

                return exchange.getResponse()
                        .setComplete();
            }

            if (path.startsWith("/teacher/") &&
                    !"TEACHER".equals(role) &&
                    !"ADMIN".equals(role)) {

                exchange.getResponse()
                        .setStatusCode(
                                HttpStatus.FORBIDDEN);

                return exchange.getResponse()
                        .setComplete();
            }

            if (path.startsWith("/student/") &&
                    !"STUDENT".equals(role)) {

                exchange.getResponse()
                        .setStatusCode(
                                HttpStatus.FORBIDDEN);

                return exchange.getResponse()
                        .setComplete();
            }

            jwt.getEmail(token);

            return chain.filter(exchange);

        } catch (Exception e) {

            exchange.getResponse()
                    .setStatusCode(
                            HttpStatus.UNAUTHORIZED);

            return exchange.getResponse()
                    .setComplete();
        }
    }

    @Override
    public int getOrder() {
        return -1;
    }
}