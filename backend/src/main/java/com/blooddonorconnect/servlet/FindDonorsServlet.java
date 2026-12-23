
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Set;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import com.blooddonorconnect.servlet.DBConnection;

@WebServlet("/find-donors")
public class FindDonorsServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private static final Set<String> BLOOD_GROUPS = Set.of(
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    );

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

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String bloodGroup = request.getParameter("bloodGroup");
        String city = request.getParameter("city");

        // Validate search inputs
        if (bloodGroup == null || city == null) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "{\"message\":\"Blood group and city are required.\"}"
            );

            return;
        }

        bloodGroup = bloodGroup.trim();
        city = city.trim();

        if (!BLOOD_GROUPS.contains(bloodGroup)
                || city.isEmpty()
                || city.length() > 100) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "{\"message\":\"Invalid search details.\"}"
            );

            return;
        }

        // Search available donors with contact preference
        String sql =
            "SELECT donor_id, blood_group, city, " +
            "availability, share_phone " +
            "FROM donors " +
            "WHERE blood_group = ? " +
            "AND LOWER(TRIM(city)) = LOWER(?) " +
            "AND availability = TRUE " +
            "ORDER BY donor_id LIMIT 100";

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

                statement.setString(1, bloodGroup);
                statement.setString(2, city);

                try (ResultSet result =
                        statement.executeQuery()) {

                    StringBuilder json =
                        new StringBuilder("[");

                    boolean first = true;

                    while (result.next()) {

                        if (!first) {
                            json.append(",");
                        }

                        json.append("{");

                        json.append("\"donorId\":")
                            .append(result.getInt("donor_id"))
                            .append(",");

                        json.append("\"bloodGroup\":\"")
                            .append(escapeJson(
                                result.getString("blood_group")))
                            .append("\",");

                        json.append("\"city\":\"")
                            .append(escapeJson(
                                result.getString("city")))
                            .append("\",");

                        json.append("\"availability\":")
                            .append(result.getBoolean("availability"))
                            .append(",");

                        // Return contact preference only
                        json.append("\"sharePhone\":")
                            .append(result.getBoolean("share_phone"));

                        json.append("}");

                        first = false;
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

        } catch (Exception e) {

            log("Donor search failed", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "{\"message\":\"Unable to search donors.\"}"
            );
        }
    }

    // Escape special characters for JSON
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

                default:

                    if (c < 32) {

                        escaped.append(
                            String.format("\\u%04x", (int) c)
                        );

                    } else {

                        escaped.append(c);
                    }
            }
        }

        return escaped.toString();
    }
}
