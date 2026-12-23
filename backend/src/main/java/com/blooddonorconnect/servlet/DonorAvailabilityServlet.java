
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/availability")
public class DonorAvailabilityServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private void setCorsHeaders(HttpServletResponse response) {

        response.setHeader("Access-Control-Allow-Origin",
                AppConfig.FRONTEND_ORIGIN);

        response.setHeader("Access-Control-Allow-Methods",
                "POST, OPTIONS");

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

        response.setStatus(
                HttpServletResponse.SC_NO_CONTENT);
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        // Protect against unauthorized cross-origin requests
        if (!AppConfig.FRONTEND_ORIGIN.equals(
                request.getHeader("Origin"))) {

            response.setStatus(
                    HttpServletResponse.SC_FORBIDDEN);

            response.getWriter().write("Request not allowed.");
            return;
        }

        HttpSession session = request.getSession(false);

        if (session == null ||
                session.getAttribute("donorId") == null) {

            response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED);

            response.getWriter().write("Please login first.");
            return;
        }

        int donorId =
                (Integer) session.getAttribute("donorId");

        String availabilityValue =
                request.getParameter("availability");

        if (!"true".equals(availabilityValue) &&
                !"false".equals(availabilityValue)) {

            response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST);

            response.getWriter().write(
                    "Invalid availability value.");
            return;
        }

        boolean availability =
                Boolean.parseBoolean(availabilityValue);

        String sql = "UPDATE donors SET availability = ? "
                + "WHERE donor_id = ?";

        try (Connection connection =
                DBConnection.getConnection()) {

            if (connection == null) {

                response.setStatus(
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR);

                response.getWriter().write(
                        "Database connection failed.");
                return;
            }

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setBoolean(1, availability);
                statement.setInt(2, donorId);

                int rowsUpdated = statement.executeUpdate();

                if (rowsUpdated > 0) {

                    response.setStatus(
                            HttpServletResponse.SC_OK);

                    response.getWriter().write(
                            "Availability updated successfully!");

                } else {

                    response.setStatus(
                            HttpServletResponse.SC_NOT_FOUND);

                    response.getWriter().write(
                            "Donor not found.");
                }
            }

        } catch (Exception e) {

            e.printStackTrace();

            response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR);

            response.getWriter().write(
                    "Unable to update availability.");
        }
    }
}
