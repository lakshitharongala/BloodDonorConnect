
package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.util.Set;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/update-profile")
public class DonorUpdateProfileServlet extends HttpServlet {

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

        request.setCharacterEncoding("UTF-8");
        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        // Validate request origin
        if (!AppConfig.FRONTEND_ORIGIN.equals(
                request.getHeader("Origin"))) {

            response.setStatus(
                    HttpServletResponse.SC_FORBIDDEN);

            response.getWriter().write("Request not allowed.");
            return;
        }

        // Check login session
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

        // Receive updated profile details
        String fullName = request.getParameter("fullName");
        String phone = request.getParameter("phone");
        String bloodGroup = request.getParameter("bloodGroup");
        String city = request.getParameter("city");
        String address = request.getParameter("address");

        // Validate required fields
        if (fullName == null || fullName.isBlank() ||
                phone == null ||
                bloodGroup == null ||
                city == null || city.isBlank() ||
                address == null || address.isBlank()) {

            response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST);

            response.getWriter().write(
                    "All fields are required.");
            return;
        }

        fullName = fullName.trim();
        phone = phone.trim();
        bloodGroup = bloodGroup.trim();
        city = city.trim();
        address = address.trim();

        // Validate phone number
        if (!phone.matches("[0-9]{10}")) {

            response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST);

            response.getWriter().write(
                    "Enter a valid 10-digit phone number.");
            return;
        }

        // Validate blood group
        Set<String> validBloodGroups = Set.of(
                "A+", "A-", "B+", "B-",
                "AB+", "AB-", "O+", "O-");

        if (!validBloodGroups.contains(bloodGroup) ||
                fullName.length() > 100 ||
                city.length() > 100 ||
                address.length() > 1000) {

            response.setStatus(
                    HttpServletResponse.SC_BAD_REQUEST);

            response.getWriter().write(
                    "Invalid profile details.");
            return;
        }

        // Update donor profile
        String sql = "UPDATE donors SET "
                + "full_name = ?, "
                + "phone = ?, "
                + "blood_group = ?, "
                + "city = ?, "
                + "address = ? "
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

                statement.setString(1, fullName);
                statement.setString(2, phone);
                statement.setString(3, bloodGroup);
                statement.setString(4, city);
                statement.setString(5, address);
                statement.setInt(6, donorId);

                int rowsUpdated = statement.executeUpdate();

                if (rowsUpdated > 0) {

                    session.setAttribute("fullName", fullName);

                    response.setStatus(
                            HttpServletResponse.SC_OK);

                    response.getWriter().write(
                            "Profile updated successfully!");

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
                    "Unable to update profile.");
        }
    }
}
