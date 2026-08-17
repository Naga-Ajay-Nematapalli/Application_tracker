package com.placement.companion;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PlacementCompanionApplication {

    public static void main(String[] args) {
        SpringApplication.run(PlacementCompanionApplication.class, args);
        System.out.println("🚀 Placement Companion Spring Boot REST API Service started successfully on http://localhost:8080");
    }
}
