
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

@WebServlet("/update-blood-request-status")
public class UpdateBloodRequestStatusServlet extends HttpServlet {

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

        // Get request details
        String requestIdValue =
            request.getParameter("requestId");

        String status =
            request.getParameter("status");

        String shareContactValue =
            request.getParameter("shareContact");

        // Validate request details
        if (requestIdValue == null || status == null) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Request ID and status are required."
            );

            return;
        }

        // Validate status
        if (!"Accepted".equals(status) &&
            !"Rejected".equals(status)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Invalid blood request status."
            );

            return;
        }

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

        // Validate contact sharing consent
        boolean shareContact = false;

        if ("Accepted".equals(status)) {

            if (!"true".equals(shareContactValue)) {

                response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST
                );

                response.getWriter().write(
                    "Explicit contact sharing consent is required to accept this request."
                );

                return;
            }

            shareContact = true;

        } else {

            // Rejected requests never share contact
            shareContact = false;

        }

        // Update status and request-specific contact permission
        String sql =
            "UPDATE blood_requests " +
            "SET status = ?, share_contact = ? " +
            "WHERE request_id = ? " +
            "AND donor_id = ? " +
            "AND status = 'Pending'";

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

                statement.setString(1, status);

                statement.setBoolean(2, shareContact);

                statement.setInt(3, requestId);

                statement.setInt(4, donorId);

                int updatedRows =
                    statement.executeUpdate();

                if (updatedRows > 0) {

                    response.setStatus(
                        HttpServletResponse.SC_OK
                    );

                    if ("Accepted".equals(status)) {

                        response.getWriter().write(
                            "Blood request accepted and contact sharing enabled successfully!"
                        );

                    } else {

                        response.getWriter().write(
                            "Blood request rejected successfully!"
                        );

                    }

                } else {

                    response.setStatus(
                        HttpServletResponse.SC_CONFLICT
                    );

                    response.getWriter().write(
                        "Request is unavailable or already responded to."
                    );

                }
            }

        } catch (SQLException e) {

            log("Blood request status update failed", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to update blood request status."
            );
        }
    }
}
