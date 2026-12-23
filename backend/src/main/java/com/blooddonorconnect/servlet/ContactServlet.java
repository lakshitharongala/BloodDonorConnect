package com.blooddonorconnect.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet("/contact")
public class ContactServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private static final String ALLOWED_ORIGIN =
            AppConfig.FRONTEND_ORIGIN;

    private static final List<String> VALID_CATEGORIES =
            Arrays.asList(
                "General Enquiry",
                "Feedback",
                "Suggestions",
                "Other Enquiries"
            );


    // CORS CONFIGURATION

    private void setCorsHeaders(
            HttpServletRequest request,
            HttpServletResponse response) {

        String origin = request.getHeader("Origin");

        if (ALLOWED_ORIGIN.equals(origin)) {

            response.setHeader(
                "Access-Control-Allow-Origin",
                ALLOWED_ORIGIN
            );

        }

        response.setHeader("Vary", "Origin");

        response.setHeader(
            "Access-Control-Allow-Methods",
            "POST, OPTIONS"
        );

        response.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type"
        );

    }


    // HANDLE PREFLIGHT REQUEST

    @Override
    protected void doOptions(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(request, response);

        if (!ALLOWED_ORIGIN.equals(request.getHeader("Origin"))) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            return;

        }

        response.setStatus(
            HttpServletResponse.SC_NO_CONTENT
        );

    }


    // HANDLE CONTACT FORM SUBMISSION

    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        setCorsHeaders(request, response);

        request.setCharacterEncoding("UTF-8");

        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        response.setHeader("Cache-Control", "no-store");


        // VALIDATE REQUEST ORIGIN

        if (!ALLOWED_ORIGIN.equals(request.getHeader("Origin"))) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write(
                "Request origin is not allowed."
            );

            return;

        }


        // READ FORM DATA

        String fullName = request.getParameter("fullName");
        String email = request.getParameter("email");
        String category = request.getParameter("category");
        String message = request.getParameter("message");


        // REQUIRED FIELD VALIDATION

        if (fullName == null ||
            email == null ||
            category == null ||
            message == null) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "All fields are required."
            );

            return;

        }


        // REMOVE UNNECESSARY SPACES

        fullName = fullName.trim();
        email = email.trim();
        category = category.trim();
        message = message.trim();


        // EMPTY FIELD VALIDATION

        if (fullName.isEmpty() ||
            email.isEmpty() ||
            category.isEmpty() ||
            message.isEmpty()) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Please fill in all required fields."
            );

            return;

        }


        // LENGTH VALIDATION

        if (fullName.length() > 100 ||
            email.length() > 150 ||
            message.length() > 2000) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "One or more fields exceed the allowed length."
            );

            return;

        }


        // EMAIL VALIDATION

        String emailPattern =
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";

        if (!email.matches(emailPattern)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Please enter a valid email address."
            );

            return;

        }


        // CATEGORY VALIDATION

        if (!VALID_CATEGORIES.contains(category)) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            response.getWriter().write(
                "Please select a valid enquiry category."
            );

            return;

        }


        // INSERT MESSAGE INTO POSTGRESQL

        String sql =
            "INSERT INTO contact_messages " +
            "(full_name, email, category, message) " +
            "VALUES (?, ?, ?, ?)";


        try (
            Connection connection =
                DBConnection.getConnection();

            PreparedStatement statement =
                connection.prepareStatement(sql)
        ) {

            statement.setString(1, fullName);
            statement.setString(2, email);
            statement.setString(3, category);
            statement.setString(4, message);

            int rowsInserted = statement.executeUpdate();


            // SUCCESS RESPONSE

            if (rowsInserted > 0) {

                response.setStatus(
                    HttpServletResponse.SC_CREATED
                );

                response.getWriter().write(
                    "Message sent successfully!"
                );

            } else {

                response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
                );

                response.getWriter().write(
                    "Unable to save your message."
                );

            }

        } catch (SQLException e) {

            log("Unable to save contact message.", e);

            response.setStatus(
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.getWriter().write(
                "Unable to send your message. Please try again later."
            );

        }

    }

}