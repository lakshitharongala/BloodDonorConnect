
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

@WebServlet("/update-request-contact-permission")
public class UpdateRequestContactPermissionServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    // CORS configuration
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
            "text/plain;charset=UTF-8"
        );

        // Verify request origin
        if (!AppConfig.FRONTEND_ORIGIN.equals(
                request.getHeader("Origin"))) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write(
                "Request origin is not allowed."
            );

            return;
        }

        // Verify login session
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

        // Get request parameters
        String requestIdValue =
            request.getParameter("requestId");

        String shareContactValue =
            request.getParameter("shareContact");

        // Validate request ID
        int requestId;

        try {

            requestId =
                Integer.parseInt(requestIdValue);

            if (requestId <= 0) {

                throw new NumberFormatException();
            }

        } catch (NumberFormatException e) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Invalid request ID."
            );

            return;
        }

        // Validate contact sharing permission
        if (!"true".equals(shareContactValue) &&
            !"false".equals(shareContactValue)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Invalid contact sharing permission."
            );

            return;
        }

        boolean shareContact =
            Boolean.parseBoolean(shareContactValue);

        // Update permission only for the logged-in donor's
        // accepted blood request
        String sql =
            "UPDATE blood_requests " +
            "SET share_contact = ? " +
            "WHERE request_id = ? " +
            "AND donor_id = ? " +
            "AND status = 'Accepted'";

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

                statement.setBoolean(1, shareContact);

                statement.setInt(2, requestId);

                statement.setInt(3, donorId);

                int updatedRows =
                    statement.executeUpdate();

                if (updatedRows > 0) {

                    response.setStatus(
                        HttpServletResponse.SC_OK
                    );

                    if (shareContact) {

                        response.getWriter().write(
                            "Contact sharing enabled successfully!"
                        );

                    } else {

                        response.getWriter().write(
                            "Contact sharing disabled successfully!"
                        );
                    }

                } else {

                    response.setStatus(
                        HttpServletResponse.SC_NOT_FOUND
                    );

                    response.getWriter().write(
                        "Accepted blood request is unavailable."
                    );
                }
            }

        } catch (SQLException e) {

            log("Unable to update request contact permission", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to update contact sharing permission."
            );
        }
    }
}
