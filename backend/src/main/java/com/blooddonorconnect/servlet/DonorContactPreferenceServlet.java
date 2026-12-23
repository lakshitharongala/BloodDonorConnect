
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

import com.blooddonorconnect.servlet.DBConnection;

@WebServlet("/contact-preference")
public class DonorContactPreferenceServlet extends HttpServlet {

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

        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        // Validate request origin
        String origin = request.getHeader("Origin");

        if (!AppConfig.FRONTEND_ORIGIN.equals(origin)) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write("Request not allowed.");
            return;
        }

        // Check donor login session
        HttpSession session = request.getSession(false);

        if (session == null ||
                session.getAttribute("donorId") == null) {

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

        // Read contact preference
        String sharePhoneParam =
            request.getParameter("sharePhone");

        // Validate input
        if (!"true".equalsIgnoreCase(sharePhoneParam) &&
            !"false".equalsIgnoreCase(sharePhoneParam)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Invalid contact preference."
            );

            return;
        }

        boolean sharePhone =
            Boolean.parseBoolean(sharePhoneParam);

        String sql =
            "UPDATE donors SET share_phone = ? " +
            "WHERE donor_id = ?";

        // Update PostgreSQL database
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

                statement.setBoolean(1, sharePhone);
                statement.setInt(2, donorId);

                int rowsUpdated =
                    statement.executeUpdate();

                if (rowsUpdated > 0) {

                    response.setStatus(
                        HttpServletResponse.SC_OK
                    );

                    response.getWriter().write(
                        "Contact preference updated successfully!"
                    );

                } else {

                    response.setStatus(
                        HttpServletResponse.SC_NOT_FOUND
                    );

                    response.getWriter().write(
                        "Donor not found."
                    );
                }
            }

        } catch (SQLException e) {

            log("Contact preference update failed", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to update contact preference."
            );
        }
    }
}
