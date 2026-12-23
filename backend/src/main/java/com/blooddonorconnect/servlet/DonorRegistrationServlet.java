
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.security.SecureRandom;
import java.security.spec.KeySpec;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet("/register")
public class DonorRegistrationServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private void setCorsHeaders(HttpServletResponse response) {

        response.setHeader(
            "Access-Control-Allow-Origin",
            AppConfig.FRONTEND_ORIGIN
        );

        response.setHeader(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        );

        response.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type"
        );
    }

    @Override
    protected void doOptions(HttpServletRequest request,
                             HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    }

    @Override
    protected void doGet(HttpServletRequest request,
                         HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setContentType("text/html");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().println(
            "<h2>Blood Donor Connect Backend</h2>" +
            "<p>Donor Registration Servlet is working!</p>"
        );
    }

    @Override
    protected void doPost(HttpServletRequest request,
                          HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        request.setCharacterEncoding("UTF-8");
        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        String fullName = request.getParameter("fullName");
        String email = request.getParameter("email");
        String password = request.getParameter("password");
        String phone = request.getParameter("phone");
        String bloodGroup = request.getParameter("bloodGroup");
        String city = request.getParameter("city");
        String address = request.getParameter("address");
        String availabilityValue =
                request.getParameter("availability");

        if (isEmpty(fullName) || isEmpty(email) ||
            isEmpty(password) || isEmpty(phone) ||
            isEmpty(bloodGroup) || isEmpty(city) ||
            isEmpty(address)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Please fill all required fields."
            );

            return;
        }

        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$") ||
            !phone.matches("^[0-9]{10}$") ||
            password.length() < 6) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Please enter valid registration details."
            );

            return;
        }

        boolean availability =
                "true".equalsIgnoreCase(availabilityValue);

        String sql = "INSERT INTO donors " +
                "(full_name, email, password, phone, " +
                "blood_group, city, address, availability) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection connection =
                DBConnection.getConnection()) {

            if (connection == null) {

                response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
                );

                response.getWriter().write(
                    "Database connection failed."
                );

                return;
            }

            String hashedPassword = hashPassword(password);

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setString(1, fullName);
                statement.setString(2, email);
                statement.setString(3, hashedPassword);
                statement.setString(4, phone);
                statement.setString(5, bloodGroup);
                statement.setString(6, city);
                statement.setString(7, address);
                statement.setBoolean(8, availability);

                statement.executeUpdate();

                response.setStatus(
                    HttpServletResponse.SC_CREATED
                );

                response.getWriter().write(
                    "Donor registration successful!"
                );
            }

        } catch (SQLException e) {

            if ("23505".equals(e.getSQLState())) {

                response.setStatus(
                    HttpServletResponse.SC_CONFLICT
                );

                response.getWriter().write(
                    "This email is already registered."
                );

            } else {

                e.printStackTrace();

                response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
                );

                response.getWriter().write(
                    "Registration failed. Please try again."
                );
            }

        } catch (Exception e) {

            e.printStackTrace();

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to process registration."
            );
        }
    }

    private boolean isEmpty(String value) {

        return value == null || value.trim().isEmpty();
    }

    private String hashPassword(String password)
            throws Exception {

        byte[] salt = new byte[16];

        new SecureRandom().nextBytes(salt);

        KeySpec spec = new PBEKeySpec(
                password.toCharArray(),
                salt,
                210000,
                256
        );

        SecretKeyFactory factory =
                SecretKeyFactory.getInstance(
                    "PBKDF2WithHmacSHA256"
                );

        byte[] hash =
                factory.generateSecret(spec).getEncoded();

        return "PBKDF2$210000$" +
                Base64.getEncoder().encodeToString(salt) + "$" +
                Base64.getEncoder().encodeToString(hash);
    }
}
