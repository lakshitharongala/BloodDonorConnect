
package com.blooddonorconnect.servlet;

import com.blooddonorconnect.servlet.DBConnection;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/received-blood-requests")
public class ReceivedBloodRequestsServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    // CORS configuration
    private void setCorsHeaders(HttpServletResponse response) {

        response.setHeader(
            "Access-Control-Allow-Origin",
            AppConfig.FRONTEND_ORIGIN
        );

        response.setHeader(
            "Access-Control-Allow-Methods",
            "GET, OPTIONS"
        );

        response.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type"
        );

        response.setHeader(
            "Access-Control-Allow-Credentials",
            "true"
        );

        response.setHeader("Cache-Control", "no-store");
    }

    @Override
    protected void doOptions(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setStatus(
            HttpServletResponse.SC_NO_CONTENT
        );
    }

    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setContentType(
            "application/json;charset=UTF-8"
        );

        // Check login session
        HttpSession session = request.getSession(false);

        if (session == null ||
            session.getAttribute("donorId") == null) {

            response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED
            );

            response.getWriter().write(
                "{\"message\":\"Please login first.\"}"
            );

            return;
        }

        // Get logged-in donor ID
        int donorId =
            (Integer) session.getAttribute("donorId");

        // Retrieve requests belonging to this donor
        // Include request-specific contact permission
        String sql =
            "SELECT request_id, blood_group, " +
            "hospital_name, city, units_required, " +
            "required_date, message, status, " +
            "share_contact, created_at " +
            "FROM blood_requests " +
            "WHERE donor_id = ? " +
            "ORDER BY created_at DESC, request_id DESC";

        try (Connection connection =
                DBConnection.getConnection()) {

            if (connection == null) {

                response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
                );

                response.getWriter().write(
                    "{\"message\":\"Database connection failed.\"}"
                );

                return;
            }

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setInt(1, donorId);

                try (ResultSet resultSet =
                        statement.executeQuery()) {

                    StringBuilder json =
                        new StringBuilder("[");

                    boolean first = true;

                    while (resultSet.next()) {

                        if (!first) {

                            json.append(",");
                        }

                        first = false;

                        json.append("{");

                        json.append("\"requestId\":")
                            .append(resultSet.getInt("request_id"))
                            .append(",");

                        json.append("\"bloodGroup\":\"")
                            .append(escapeJson(
                                resultSet.getString("blood_group")
                            ))
                            .append("\",");

                        json.append("\"hospitalName\":\"")
                            .append(escapeJson(
                                resultSet.getString("hospital_name")
                            ))
                            .append("\",");

                        json.append("\"city\":\"")
                            .append(escapeJson(
                                resultSet.getString("city")
                            ))
                            .append("\",");

                        json.append("\"unitsRequired\":")
                            .append(resultSet.getInt("units_required"))
                            .append(",");

                        json.append("\"requiredDate\":\"")
                            .append(escapeJson(
                                resultSet.getString("required_date")
                            ))
                            .append("\",");

                        json.append("\"message\":\"")
                            .append(escapeJson(
                                resultSet.getString("message")
                            ))
                            .append("\",");

                        json.append("\"status\":\"")
                            .append(escapeJson(
                                resultSet.getString("status")
                            ))
                            .append("\",");

                        // Request-specific contact permission
                        json.append("\"shareContact\":")
                            .append(resultSet.getBoolean("share_contact"))
                            .append(",");

                        json.append("\"createdAt\":\"")
                            .append(escapeJson(
                                resultSet.getString("created_at")
                            ))
                            .append("\"");

                        json.append("}");
                    }

                    json.append("]");

                    response.setStatus(
                        HttpServletResponse.SC_OK
                    );

                    response.getWriter().write(
                        json.toString()
                    );
                }
            }

        } catch (SQLException e) {

            log("Unable to retrieve blood requests", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "{\"message\":\"Unable to retrieve blood requests.\"}"
            );
        }
    }

    // Escape special characters for valid JSON
    private String escapeJson(String value) {

        if (value == null) {

            return "";
        }

        StringBuilder escaped = new StringBuilder();

        for (int i = 0; i < value.length(); i++) {

            char character = value.charAt(i);

            switch (character) {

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

                    if (character < 32) {

                        escaped.append(
                            String.format("\\u%04x", (int) character)
                        );

                    } else {

                        escaped.append(character);
                    }
            }
        }

        return escaped.toString();
    }
}
