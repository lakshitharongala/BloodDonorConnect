
package com.blooddonorconnect.servlet;

import java.io.IOException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/logout")
public class DonorLogoutServlet extends HttpServlet {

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

        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        String origin = request.getHeader("Origin");

        if (!AppConfig.FRONTEND_ORIGIN.equals(origin)) {

            response.setStatus(
                HttpServletResponse.SC_FORBIDDEN
            );

            response.getWriter().write("Request blocked.");
            return;
        }

        // Get existing donor session
        HttpSession session = request.getSession(false);

        // Destroy the session
        if (session != null) {
            session.invalidate();
        }

        response.setStatus(HttpServletResponse.SC_OK);

        response.getWriter().write(
            "Logout successful!"
        );
    }
}
