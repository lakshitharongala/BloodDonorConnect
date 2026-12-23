
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.spec.KeySpec;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/login")
public class DonorLoginServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private void setCorsHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin",
                AppConfig.FRONTEND_ORIGIN);
        response.setHeader("Access-Control-Allow-Methods",
                "GET, POST, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers",
                "Content-Type");
        response.setHeader("Access-Control-Allow-Credentials",
                "true");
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
        response.setContentType("text/plain");
        response.getWriter().write("Donor Login Servlet is working!");
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        request.setCharacterEncoding("UTF-8");
        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        String email = request.getParameter("email");
        String password = request.getParameter("password");

        if (email == null || email.trim().isEmpty()
                || password == null || password.isEmpty()) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write(
                    "Email and password are required.");
            return;
        }

        String sql = "SELECT donor_id, full_name, email, password "
                + "FROM donors WHERE email = ?";

        try (Connection connection = DBConnection.getConnection()) {

            if (connection == null) {
                response.setStatus(
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().write("Database connection failed.");
                return;
            }

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setString(1, email.trim());

                try (ResultSet result = statement.executeQuery()) {

                    if (result.next() && verifyPassword(
                            password, result.getString("password"))) {

                        HttpSession oldSession =
                                request.getSession(false);

                        if (oldSession != null) {
                            oldSession.invalidate();
                        }

                        HttpSession session = request.getSession(true);

                        session.setAttribute("donorId",
                                result.getInt("donor_id"));

                        session.setAttribute("fullName",
                                result.getString("full_name"));

                        session.setAttribute("email",
                                result.getString("email"));

                        session.setMaxInactiveInterval(30 * 60);

                        response.setStatus(HttpServletResponse.SC_OK);
                        response.getWriter().write("Login successful!");
                        return;
                    }

                    response.setStatus(
                            HttpServletResponse.SC_UNAUTHORIZED);

                    response.getWriter().write(
                            "Invalid email or password.");
                }
            }

        } catch (Exception e) {

            e.printStackTrace();

            response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR);

            response.getWriter().write(
                    "Login failed. Please try again.");
        }
    }

    private boolean verifyPassword(String password,
            String storedPassword) throws Exception {

        if (storedPassword == null) {
            return false;
        }

        String[] parts = storedPassword.split("\\$");

        if (parts.length != 4 || !parts[0].equals("PBKDF2")) {
            return false;
        }

        int iterations = Integer.parseInt(parts[1]);

        byte[] salt = Base64.getDecoder().decode(parts[2]);

        byte[] storedHash = Base64.getDecoder().decode(parts[3]);

        KeySpec spec = new PBEKeySpec(
                password.toCharArray(),
                salt,
                iterations,
                256);

        SecretKeyFactory factory =
                SecretKeyFactory.getInstance(
                        "PBKDF2WithHmacSHA256");

        byte[] calculatedHash =
                factory.generateSecret(spec).getEncoded();

        return MessageDigest.isEqual(storedHash, calculatedHash);
    }
}
