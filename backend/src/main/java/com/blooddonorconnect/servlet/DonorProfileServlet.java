package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/profile")
public class DonorProfileServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private void setCorsHeaders(HttpServletResponse response) {

        response.setHeader("Access-Control-Allow-Origin",
                AppConfig.FRONTEND_ORIGIN);

        response.setHeader("Access-Control-Allow-Methods",
                "GET, OPTIONS");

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

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.setHeader("Cache-Control", "no-store");

        HttpSession session = request.getSession(false);

        if (session == null ||
                !(session.getAttribute("donorId") instanceof Integer)) {

            response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED);

            response.getWriter().write(
                    "{\"message\":\"Please login first.\"}");

            return;
        }

        int donorId = (Integer) session.getAttribute("donorId");

        // Retrieve donor profile, contact preference
        // and live location sharing status

        String sql = "SELECT donor_id, full_name, email, phone, "
                + "blood_group, city, address, availability, share_phone, "
                + "live_location_enabled, location_updated_at "
                + "FROM donors WHERE donor_id = ?";

        try (Connection connection = DBConnection.getConnection()) {

            if (connection == null) {

                response.setStatus(
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR);

                response.getWriter().write(
                        "{\"message\":\"Database connection failed.\"}");

                return;
            }

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setInt(1, donorId);

                try (ResultSet result = statement.executeQuery()) {

                    if (result.next()) {

                        java.sql.Timestamp locationTimestamp =
                                result.getTimestamp("location_updated_at");

                        String locationUpdatedAt =
                                locationTimestamp == null
                                ? "null"
                                : "\"" + locationTimestamp.toInstant().toString()
                                + "\"";

                        String json = "{"

                            + "\"donorId\":"
                            + result.getInt("donor_id") + ","

                            + "\"fullName\":\""
                            + escapeJson(result.getString("full_name")) + "\","

                            + "\"email\":\""
                            + escapeJson(result.getString("email")) + "\","

                            + "\"phone\":\""
                            + escapeJson(result.getString("phone")) + "\","

                            + "\"bloodGroup\":\""
                            + escapeJson(result.getString("blood_group")) + "\","

                            + "\"city\":\""
                            + escapeJson(result.getString("city")) + "\","

                            + "\"address\":\""
                            + escapeJson(result.getString("address")) + "\","

                            + "\"availability\":"
                            + result.getBoolean("availability") + ","

                            + "\"sharePhone\":"
                            + result.getBoolean("share_phone") + ","

                            + "\"liveLocationEnabled\":"
                            + result.getBoolean("live_location_enabled") + ","

                            + "\"locationUpdatedAt\":"
                            + locationUpdatedAt

                            + "}";

                        response.setStatus(
                                HttpServletResponse.SC_OK);

                        response.getWriter().write(json);

                    } else {

                        response.setStatus(
                                HttpServletResponse.SC_NOT_FOUND);

                        response.getWriter().write(
                                "{\"message\":\"Donor not found.\"}");
                    }
                }
            }

        } catch (Exception e) {

            log("Unable to retrieve donor profile", e);

            response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR);

            response.getWriter().write(
                    "{\"message\":\"Unable to retrieve donor profile.\"}");
        }
    }

    private String escapeJson(String value) {

        if (value == null) {
            return "";
        }

        StringBuilder escaped = new StringBuilder();

        for (char c : value.toCharArray()) {

            switch (c) {

                case '"':
                    escaped.append("\\\"");
                    break;

                case '\\':
                    escaped.append("\\\\");
                    break;

                case '\n':
                    escaped.append("\\n");
                    break;

                case '\r':
                    escaped.append("\\r");
                    break;

                case '\t':
                    escaped.append("\\t");
                    break;

                default:

                    if (c < 32) {

                        escaped.append(
                                String.format("\\u%04x", (int) c));

                    } else {

                        escaped.append(c);
                    }
            }
        }

        return escaped.toString();
    }
}