
package com.blooddonorconnect.servlet;

import com.blooddonorconnect.servlet.DBConnection;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Set;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/blood-request")
public class BloodRequestServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private static final Set<String> BLOOD_GROUPS = Set.of(
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    );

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

            response.setStatus(403);
            response.getWriter().write(
                "Request not allowed."
            );
            return;
        }

        // Verify login session
        HttpSession session = request.getSession(false);

        if (session == null ||
                session.getAttribute("donorId") == null) {

            response.setStatus(401);
            response.getWriter().write(
                "Please login to send a blood request."
            );
            return;
        }

        int requesterId =
            (Integer) session.getAttribute("donorId");

        // Receive form data
        String donorIdParam =
            request.getParameter("donorId");

        String bloodGroup =
            request.getParameter("bloodGroup");

        String hospitalName =
            request.getParameter("hospitalName");

        String city =
            request.getParameter("city");

        String unitsParam =
            request.getParameter("unitsRequired");

        String requiredDateParam =
            request.getParameter("requiredDate");

        String message =
            request.getParameter("message");

        // Validate required fields
        if (donorIdParam == null ||
            bloodGroup == null ||
            hospitalName == null ||
            city == null ||
            unitsParam == null ||
            requiredDateParam == null) {

            response.setStatus(400);
            response.getWriter().write(
                "Please fill all required fields."
            );
            return;
        }

        bloodGroup = bloodGroup.trim();
        hospitalName = hospitalName.trim();
        city = city.trim();

        message = message == null ? "" : message.trim();

        if (!BLOOD_GROUPS.contains(bloodGroup) ||
            hospitalName.isEmpty() ||
            city.isEmpty() ||
            hospitalName.length() > 150 ||
            city.length() > 100 ||
            message.length() > 1000) {

            response.setStatus(400);
            response.getWriter().write(
                "Invalid blood request details."
            );
            return;
        }

        int donorId;
        int unitsRequired;
        LocalDate requiredDate;

        try {

            donorId = Integer.parseInt(donorIdParam);

            unitsRequired = Integer.parseInt(unitsParam);

            requiredDate =
                LocalDate.parse(requiredDateParam);

        } catch (RuntimeException e) {

            response.setStatus(400);
            response.getWriter().write(
                "Invalid donor ID, units or required date."
            );
            return;
        }

        // Validate donor and units
        if (donorId <= 0 ||
            unitsRequired <= 0) {

            response.setStatus(400);
            response.getWriter().write(
                "Invalid donor or blood units."
            );
            return;
        }

        // Prevent self-request
        if (requesterId == donorId) {

            response.setStatus(400);
            response.getWriter().write(
                "You cannot send a blood request to yourself."
            );
            return;
        }

        // Prevent past dates
        if (requiredDate.isBefore(
                LocalDate.now(ZoneId.of("Asia/Kolkata")))) {

            response.setStatus(400);
            response.getWriter().write(
                "Required date cannot be in the past."
            );
            return;
        }

        // Insert only if the donor is available
        // and matches the requested blood group
        String sql =
            "INSERT INTO blood_requests " +
            "(requester_id, donor_id, blood_group, " +
            "hospital_name, city, units_required, " +
            "required_date, message, status) " +
            "SELECT ?, donor_id, ?, ?, ?, ?, ?, ?, 'Pending' " +
            "FROM donors " +
            "WHERE donor_id = ? " +
            "AND availability = TRUE " +
            "AND blood_group = ?";

        try (Connection connection =
                DBConnection.getConnection()) {

            if (connection == null) {

                response.setStatus(500);
                response.getWriter().write(
                    "Database connection failed."
                );
                return;
            }

            try (PreparedStatement statement =
                    connection.prepareStatement(sql)) {

                statement.setInt(1, requesterId);
                statement.setString(2, bloodGroup);
                statement.setString(3, hospitalName);
                statement.setString(4, city);
                statement.setInt(5, unitsRequired);

                statement.setDate(
                    6, Date.valueOf(requiredDate)
                );

                statement.setString(7, message);
                statement.setInt(8, donorId);
                statement.setString(9, bloodGroup);

                int rowsInserted =
                    statement.executeUpdate();

                if (rowsInserted > 0) {

                    response.setStatus(201);

                    response.getWriter().write(
                        "Blood request sent successfully!"
                    );

                } else {

                    response.setStatus(404);

                    response.getWriter().write(
                        "Donor is unavailable or blood group does not match."
                    );
                }
            }

        } catch (SQLException e) {

            log("Blood request creation failed", e);

            response.setStatus(500);

            response.getWriter().write(
                "Unable to send blood request. Please try again."
            );
        }
    }
}
