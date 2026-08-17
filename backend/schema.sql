-- Database creation script for Placement Companion
CREATE DATABASE IF NOT EXISTS placement_db;
USE placement_db;

-- Applications Table DDL
CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(64) PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    job_title VARCHAR(100) NOT NULL,
    job_type VARCHAR(50) DEFAULT 'Full-time',
    location VARCHAR(100),
    package_offered VARCHAR(50),
    application_date VARCHAR(20),
    status VARCHAR(50) NOT NULL DEFAULT 'Applied',
    interview_date VARCHAR(50),
    job_url TEXT,
    contact_email VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_company (company_name),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Sample Student Placement Applications Data
INSERT INTO applications (id, company_name, job_title, job_type, location, package_offered, application_date, status, interview_date, job_url, contact_email, notes)
VALUES 
('1', 'Google', 'Software Development Engineer (SDE-1)', 'Full-time', 'Bengaluru, India (Hybrid)', '28.5 LPA', '2026-07-15', 'Interview', '2026-08-20T14:00', 'https://careers.google.com/jobs/results/12345', 'campus-hiring@google.com', 'Cleared Technical Round 1 (Data Structures & System Design basics). Next: Technical Round 2 with Senior Engineer.'),
('2', 'Microsoft', 'Software Engineer Intern', 'Internship', 'Hyderabad, India', '₹1.2 Lakh/month', '2026-07-20', 'Shortlisted', NULL, 'https://careers.microsoft.com/students', 'recruiting@microsoft.com', 'Resume shortlisted after Online Coding Assessment on HackerRank.'),
('3', 'Razorpay', 'Backend Developer', 'Full-time', 'Bengaluru, India', '18.0 LPA', '2026-08-01', 'Selected', '2026-08-10T11:00', 'https://razorpay.com/jobs', 'talent@razorpay.com', 'OFFER LETTER RECEIVED! 🎉 Base 15L + 3L joining bonus.'),
('4', 'Amazon', 'SDE Intern (6 Months)', 'Internship', 'Chennai, India', '₹80,000/month', '2026-07-10', 'Rejected', '2026-07-28T16:00', 'https://amazon.jobs/student-programs', 'university@amazon.com', 'Attempted OA2 & Managerial interview. Work on Graph algorithms.'),
('5', 'Zomato', 'Product Engineering Intern', 'Internship', 'Gurugram, India', '₹60,000/month', '2026-08-05', 'Applied', NULL, 'https://zomato.careers', 'careers@zomato.com', 'Applied via college campus placement portal.')
ON DUPLICATE KEY UPDATE id=id;
