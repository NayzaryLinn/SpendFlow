package com.mmh.Spring_Security.Entity;

public enum Department {
    ENGINEERING("Engineering Team"),
    BACKEND_SECURITY("Backend & Security"),
    PRODUCT_DESIGN("Product & Design"),
    SALES_MARKETING("Sales & Marketing"),
    FINANCE_HR("Finance & HR");

    private final String displayName;

    Department(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}