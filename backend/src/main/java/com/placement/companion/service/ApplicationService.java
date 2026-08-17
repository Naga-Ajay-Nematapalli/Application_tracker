package com.placement.companion.service;

import com.placement.companion.model.Application;
import com.placement.companion.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;

    @Autowired
    public ApplicationService(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    // Retrieve all placement applications
    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    // Get single application by ID
    public Optional<Application> getApplicationById(String id) {
        return applicationRepository.findById(id);
    }

    // Save/Create application
    public Application createApplication(Application application) {
        return applicationRepository.save(application);
    }

    // Update application
    public Application updateApplication(String id, Application updatedData) {
        return applicationRepository.findById(id).map(existingApp -> {
            existingApp.setCompanyName(updatedData.getCompanyName());
            existingApp.setJobTitle(updatedData.getJobTitle());
            existingApp.setJobType(updatedData.getJobType());
            existingApp.setLocation(updatedData.getLocation());
            existingApp.setPackageOffered(updatedData.getPackageOffered());
            existingApp.setApplicationDate(updatedData.getApplicationDate());
            existingApp.setStatus(updatedData.getStatus());
            existingApp.setInterviewDate(updatedData.getInterviewDate());
            existingApp.setJobUrl(updatedData.getJobUrl());
            existingApp.setContactEmail(updatedData.getContactEmail());
            existingApp.setNotes(updatedData.getNotes());
            return applicationRepository.save(existingApp);
        }).orElseThrow(() -> new RuntimeException("Application not found with ID: " + id));
    }

    // Update Application Status
    public Application updateStatus(String id, String status) {
        return applicationRepository.findById(id).map(existingApp -> {
            existingApp.setStatus(status);
            return applicationRepository.save(existingApp);
        }).orElseThrow(() -> new RuntimeException("Application not found with ID: " + id));
    }

    // Delete application
    public void deleteApplication(String id) {
        applicationRepository.deleteById(id);
    }
}
