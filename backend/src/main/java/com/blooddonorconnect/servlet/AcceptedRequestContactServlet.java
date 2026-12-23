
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

@WebServlet("/accepted-request-contact")
public class AcceptedRequestContactServlet extends HttpServlet {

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

        response.setHeader(
            "Cache-Control",
            "no-store"
        );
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
                "{\"message\":\"Request origin is not allowed.\"}"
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
                "{\"message\":\"Please login first.\"}"
            );

            return;
        }

        int requesterId =
            (Integer) session.getAttribute("donorId");

        String requestIdParam =
            request.getParameter("requestId");

        int requestId;

        // Validate request ID
        try {

            requestId = Integer.parseInt(requestIdParam);

            if (requestId <= 0) {

                throw new NumberFormatException();

            }

        } catch (NumberFormatException e) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "{\"message\":\"Invalid request ID.\"}"
            );

            return;
        }

        // Retrieve donor contact only when:
        // 1. Request belongs to logged-in requester
        // 2. Request is accepted
        // 3. Donor has granted request-specific consent

        String sql =
            "SELECT d.phone " +
            "FROM blood_requests br " +
            "INNER JOIN donors d " +
            "ON br.donor_id = d.donor_id " +
            "WHERE br.request_id = ? " +
            "AND br.requester_id = ? " +
            "AND br.status = 'Accepted' " +
            "AND br.share_contact = TRUE";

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

                statement.setInt(1, requestId);

                statement.setInt(2, requesterId);

                try (ResultSet resultSet =
                        statement.executeQuery()) {

                    if (resultSet.next()) {

                        String phone =
                            resultSet.getString("phone");

                        // Validate stored phone number
                        if (phone == null ||
                                !phone.matches("[0-9]{10}")) {

                            response.setStatus(
                                HttpServletResponse.SC_NOT_FOUND
                            );

                            response.getWriter().write(
                                "{\"message\":\"Contact number is unavailable.\"}"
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
                            "{\"message\":\"Contact is unavailable or permission has not been granted for this request.\"}"
                        );

                    }
                }
            }

        } catch (SQLException e) {

            log("Unable to retrieve accepted request contact", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "{\"message\":\"Unable to retrieve donor contact.\"}"
            );
        }
    }
}
