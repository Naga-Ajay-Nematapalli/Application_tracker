package com.placement.companion.repository;

import com.placement.companion.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, String> {

    // Custom Query Methods
    List<Application> findByStatus(String status);

    List<Application> findByCompanyNameContainingIgnoreCase(String companyName);

    List<Application> findByJobType(String jobType);

    long countByStatus(String status);
}
