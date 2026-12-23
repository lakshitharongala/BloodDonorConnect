
package com.blooddonorconnect.servlet;

import java.sql.Connection;

public class DBTest {

    public static void main(String[] args) {

        Connection connection = DBConnection.getConnection();

        if (connection != null) {

            System.out.println("SUCCESS: Java connected to PostgreSQL!");

            try {
                connection.close();
                System.out.println("Database connection closed.");

            } catch (Exception e) {
                e.printStackTrace();
            }

        } else {

            System.out.println("FAILED: Database connection not established.");

        }
    }
}
