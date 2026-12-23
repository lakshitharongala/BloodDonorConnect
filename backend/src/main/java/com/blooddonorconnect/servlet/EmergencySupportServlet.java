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

@WebServlet("/emergency-support")
public class EmergencySupportServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        response.setHeader(
            "Access-Control-Allow-Origin",
            AppConfig.FRONTEND_ORIGIN
        );

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String sql =
            "SELECT organization_id, organization_name, " +
            "state, city, phone, website, description, " +
            "coverage_type, contact_type " +
            "FROM blood_support_organizations " +
            "WHERE is_verified = TRUE " +
            "ORDER BY CASE " +
            "WHEN coverage_type = 'NATIONAL' THEN 1 " +
            "WHEN coverage_type = 'REGIONAL' THEN 2 " +
            "ELSE 3 END, organization_id";

        StringBuilder json = new StringBuilder("[");

        try (
            Connection conn = DBConnection.getConnection();

            PreparedStatement ps =
                conn.prepareStatement(sql);

            ResultSet rs = ps.executeQuery()
        ) {

            boolean first = true;

            while (rs.next()) {

                if (!first) {
                    json.append(",");
                }

                json.append("{");

                json.append("\"organizationId\":")
                    .append(rs.getInt("organization_id"))
                    .append(",");

                json.append("\"organizationName\":")
                    .append(toJson(
                        rs.getString("organization_name")))
                    .append(",");

                json.append("\"state\":")
                    .append(toJson(rs.getString("state")))
                    .append(",");

                json.append("\"city\":")
                    .append(toJson(rs.getString("city")))
                    .append(",");

                json.append("\"phone\":")
                    .append(toJson(rs.getString("phone")))
                    .append(",");

                json.append("\"website\":")
                    .append(toJson(rs.getString("website")))
                    .append(",");

                json.append("\"description\":")
                    .append(toJson(
                        rs.getString("description")))
                    .append(",");

                json.append("\"coverageType\":")
                    .append(toJson(
                        rs.getString("coverage_type")))
                    .append(",");

                json.append("\"contactType\":")
                    .append(toJson(
                        rs.getString("contact_type")));

                json.append("}");

                first = false;
            }

            json.append("]");

            response.getWriter().write(json.toString());

        } catch (Exception e) {

            log("Unable to retrieve blood support organizations", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "{\"error\":\"Unable to retrieve organizations.\"}"
            );
        }
    }

    // Convert database values into valid JSON strings

    private String toJson(String value) {

        if (value == null) {
            return "null";
        }

        StringBuilder result = new StringBuilder("\"");

        for (char ch : value.toCharArray()) {

            switch (ch) {

                case '"':
                    result.append("\\\"");
                    break;

                case '\\':
                    result.append("\\\\");
                    break;

                case '\n':
                    result.append("\\n");
                    break;

                case '\r':
                    result.append("\\r");
                    break;

                case '\t':
                    result.append("\\t");
                    break;

                default:

                    if (ch < 32) {

                        result.append(
                            String.format("\\u%04x", (int) ch)
                        );

                    } else {

                        result.append(ch);
                    }
            }
        }

        return result.append("\"").toString();
    }
}