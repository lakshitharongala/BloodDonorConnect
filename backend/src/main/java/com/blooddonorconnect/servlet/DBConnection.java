package com.blooddonorconnect.servlet;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    private static final String URL =
            System.getenv("DB_URL");

    private static final String USER =
            System.getenv("DB_USER");

    private static final String PASSWORD =
            System.getenv("DB_PASSWORD");

    public static Connection getConnection() {

        if (URL == null || USER == null || PASSWORD == null) {

            throw new IllegalStateException(
                    "Database environment variables are missing."
            );
        }

        try {

            Class.forName("org.postgresql.Driver");

            Connection connection = DriverManager.getConnection(
                    URL, USER, PASSWORD
            );

            System.out.println("Database connected successfully!");

            return connection;

        } catch (ClassNotFoundException | SQLException e) {

            throw new IllegalStateException(
                    "Database connection failed.", e
            );
        }
    }
}