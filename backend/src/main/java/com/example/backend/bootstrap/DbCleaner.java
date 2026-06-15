package com.example.backend.bootstrap;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class DbCleaner {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/settings_db";
        String user = "postgres";
        String password = "Kittu@2007";
        try {
            // Load the driver explicitly to ensure it loads
            Class.forName("org.postgresql.Driver");
            try (Connection conn = DriverManager.getConnection(url, user, password);
                 Statement stmt = conn.createStatement()) {
                int rows = stmt.executeUpdate("DELETE FROM flyway_schema_history WHERE success = false OR version = '5'");
                System.out.println("Cleaned " + rows + " rows from flyway_schema_history.");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
