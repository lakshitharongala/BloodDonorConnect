
package com.blooddonorconnect.servlet;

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

@WebServlet("/donor-contact")
public class DonorContactServlet extends HttpServlet {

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

        request.setCharacterEncoding("UTF-8");

        response.setContentType(
            "application/json;charset=UTF-8"
        );

        // Verify request origin
        if (!AppConfig.FRONTEND_ORIGIN.equals(
                request.getHeader("Origin"))) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write(
                "{\"message\":\"Request not allowed.\"}"
            );

            return;
        }

        // Check login session
        HttpSession session = request.getSession(false);

        if (session == null ||
                session.getAttribute("donorId") == null) {

            response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED
            );

            response.getWriter().write(
                "{\"message\":\"Please login to contact donors.\"}"
            );

            return;
        }

        // Get selected donor ID
        String donorIdParam =
            request.getParameter("donorId");

        int donorId;

        try {

            donorId = Integer.parseInt(donorIdParam);

            if (donorId <= 0) {
                throw new NumberFormatException();
            }

        } catch (NumberFormatException e) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "{\"message\":\"Invalid donor ID.\"}"
            );

            return;
        }

        // Retrieve phone only when sharing is permitted
        String sql =
            "SELECT phone FROM donors " +
            "WHERE donor_id = ? " +
            "AND availability = TRUE " +
            "AND share_phone = TRUE";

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

                try (ResultSet result =
                        statement.executeQuery()) {

                    if (result.next()) {

                        String phone =
                            result.getString("phone");

                        if (phone == null ||
                                !phone.matches("[0-9]{10}")) {

                            response.setStatus(
                                HttpServletResponse.SC_NOT_FOUND
                            );

                            response.getWriter().write(
                                "{\"message\":\"Contact number unavailable.\"}"
                            );

                            return;
                        }

                        response.setStatus(
                            HttpServletResponse.SC_OK
                        );

                        response.getWriter().write(
                            "{\"phone\":\"" + phone + "\"}"
                        );

                    } else {

                        response.setStatus(
                            HttpServletResponse.SC_NOT_FOUND
                        );

                        response.getWriter().write(
                            "{\"message\":\"Donor contact details are unavailable or private.\"}"
                        );
                    }
                }
            }

        } catch (SQLException e) {

            log("Donor contact retrieval failed", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "{\"message\":\"Unable to retrieve contact details.\"}"
            );
        }
    }
}
