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

@WebServlet("/report-issue")
public class ReportIssueServlet extends HttpServlet {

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
    }

    @Override
    protected void doOptions(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);
        response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    }

    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(response);

        response.setContentType("text/plain;charset=UTF-8");
        request.setCharacterEncoding("UTF-8");

        if (!AppConfig.FRONTEND_ORIGIN.equals(
                request.getHeader("Origin"))) {

            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("Request not allowed.");
            return;
        }

        String fullName = request.getParameter("fullName");
        String email = request.getParameter("email");
        String category = request.getParameter("category");
        String subject = request.getParameter("subject");
        String description = request.getParameter("description");

        if (fullName == null || fullName.trim().isEmpty()
                || email == null || email.trim().isEmpty()
                || category == null || category.trim().isEmpty()
                || subject == null || subject.trim().isEmpty()
                || description == null || description.trim().isEmpty()) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("All fields are required.");
            return;
        }

        fullName = fullName.trim();
        email = email.trim();
        category = category.trim();
        subject = subject.trim();
        description = description.trim();

        if (fullName.length() > 100
                || email.length() > 150
                || category.length() > 100
                || subject.length() > 200
                || description.length() > 2000) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("Field length limit exceeded.");
            return;
        }

        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("Enter a valid email address.");
            return;
        }

        switch (category) {
            case "Fake Donor Profile":
            case "Incorrect Donor Information":
            case "Suspicious Activity":
            case "Blood Request Misuse":
            case "Technical Issue":
            case "Other":
                break;

            default:
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.getWriter().write("Invalid issue category.");
                return;
        }

        String sql = "INSERT INTO issue_reports "
                + "(full_name, email, category, subject, description) "
                + "VALUES (?, ?, ?, ?, ?)";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(1, fullName);
            statement.setString(2, email);
            statement.setString(3, category);
            statement.setString(4, subject);
            statement.setString(5, description);

            int rowsInserted = statement.executeUpdate();

            if (rowsInserted > 0) {

                response.setStatus(HttpServletResponse.SC_CREATED);
                response.getWriter().write(
                    "Issue reported successfully!"
                );

            } else {

                response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
                );

                response.getWriter().write(
                    "Unable to submit the report."
                );
            }

        } catch (SQLException e) {

            log("Error while submitting issue report", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Something went wrong. Please try again."
            );
        }
    }
}