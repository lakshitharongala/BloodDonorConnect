package com.blooddonorconnect.servlet;

public final class AppConfig {

    private AppConfig() {
    }

    public static final String FRONTEND_ORIGIN =
            System.getenv("FRONTEND_ORIGIN") != null
            ? System.getenv("FRONTEND_ORIGIN")
            : "http://localhost:4200";
}