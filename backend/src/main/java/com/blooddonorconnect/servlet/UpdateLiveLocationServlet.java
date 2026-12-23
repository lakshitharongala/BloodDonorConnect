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

import com.blooddonorconnect.servlet.DBConnection;

@WebServlet("/update-live-location")
public class UpdateLiveLocationServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private void setCorsHeaders(HttpServletResponse response) {

        response.setHeader(
            "Access-Control-Allow-Origin",
            AppConfig.FRONTEND_ORIGIN
        );

        response.setHeader(
            "Access-Control-Allow-Methods",
            "POST, OPTIONS"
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
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setContentType(
            "text/plain;charset=UTF-8"
        );

        // Verify request origin
        String origin = request.getHeader("Origin");

        if (!AppConfig.FRONTEND_ORIGIN.equals(origin)) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write(
                "Request origin is not allowed."
            );

            return;
        }

        // Verify donor login
        HttpSession session = request.getSession(false);

        if (session == null ||
            !(session.getAttribute("donorId") instanceof Integer)) {

            response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED
            );

            response.getWriter().write(
                "Please login first."
            );

            return;
        }

        int donorId =
            (Integer) session.getAttribute("donorId");

        String enabledValue =
            request.getParameter("liveLocationEnabled");

        // Validate location sharing preference
        if (!"true".equals(enabledValue) &&
            !"false".equals(enabledValue)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Invalid live location preference."
            );

            return;
        }

        boolean liveLocationEnabled =
            Boolean.parseBoolean(enabledValue);

        double latitude = 0;
        double longitude = 0;

        // Validate coordinates when sharing is enabled
        if (liveLocationEnabled) {

            try {

                latitude = Double.parseDouble(
                    request.getParameter("latitude")
                );

                longitude = Double.parseDouble(
                    request.getParameter("longitude")
                );

                if (!Double.isFinite(latitude) ||
                    !Double.isFinite(longitude) ||
                    latitude < -90 ||
                    latitude > 90 ||
                    longitude < -180 ||
                    longitude > 180) {

                    throw new IllegalArgumentException();
                }

            } catch (IllegalArgumentException |
                     NullPointerException e) {

                response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST
                );

                response.getWriter().write(
                    "Invalid location coordinates."
                );

                return;
            }
        }

        String sql;

        if (liveLocationEnabled) {

            sql = "UPDATE donors SET "
                + "latitude = ?, "
                + "longitude = ?, "
                + "live_location_enabled = TRUE, "
                + "location_updated_at = CURRENT_TIMESTAMP "
                + "WHERE donor_id = ?";

        } else {

            sql = "UPDATE donors SET "
                + "latitude = NULL, "
                + "longitude = NULL, "
                + "live_location_enabled = FALSE, "
                + "location_updated_at = NULL "
                + "WHERE donor_id = ?";
        }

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

            try (PreparedStatement statement =
                     connection.prepareStatement(sql)) {

                if (liveLocationEnabled) {

                    statement.setDouble(1, latitude);
                    statement.setDouble(2, longitude);
                    statement.setInt(3, donorId);

                } else {

                    statement.setInt(1, donorId);
                }

                int rowsUpdated =
                    statement.executeUpdate();

                if (rowsUpdated > 0) {

                    response.setStatus(
                        HttpServletResponse.SC_OK
                    );

                    if (liveLocationEnabled) {

                        response.getWriter().write(
                            "Live location updated successfully!"
                        );

                    } else {

                        response.getWriter().write(
                            "Live location sharing disabled successfully!"
                        );
                    }

                } else {

                    response.setStatus(
                        HttpServletResponse.SC_NOT_FOUND
                    );

                    response.getWriter().write(
                        "Donor not found."
                    );
                }
            }

        } catch (Exception e) {

            log("Unable to update live location.", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to update live location."
            );
        }
    }
}