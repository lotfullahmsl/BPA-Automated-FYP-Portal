SOFTWARE REQUIREMENTS SPECIFICATION

FYP Management System

Version: 1.0

Date: December 3, 2025

Status: Final - Ready for Implementation



Submitted By: Muhammad Shawkat & Muhammad Hamza

Section: BSE-5A

Instructor: Dr. Tamim Ahmad Khan



# TABLE OF CONTENTS

- 1. INTRODUCTION

- 2. OVERALL DESCRIPTION

- 3. FRONTEND SPECIFICATION (React.js)



# 4. BACKEND SPECIFICATION (Python Flask)

This section describes the complete backend logic and business processes. The backend handles all the system operations, data processing, calculations, validations, and communications between different parts of the system. Everything is explained in clear, descriptive language focusing on what happens and how the system works.

## 4.1 Backend Overview

The backend is built using Python Flask framework and serves as the brain of the FYP Management System. It receives requests from the frontend, processes the information, performs necessary calculations and validations, interacts with the MySQL database to store or retrieve data, and sends responses back to the frontend. The backend also handles file uploads, sends email notifications, checks plagiarism through external services, and integrates with GitHub to track student progress.

## 4.2 Technology Foundation

The backend uses several Python libraries and tools to accomplish different tasks:

- • Flask framework provides the foundation for handling web requests and responses

- • SQLAlchemy helps communicate with the MySQL database in Python language

- • JWT (JSON Web Tokens) manages user authentication and security

- • Bcrypt encrypts passwords to keep them secure

- • Flask-Mail sends email notifications to users

- • Werkzeug handles file uploads and validations



## 4.3 AUTHENTICATION PROCESSES

### 4.3.1 User Registration Process

When a new user wants to register in the system, they fill out a registration form on the frontend. The backend receives this information and performs several checks and operations:

Step-by-Step Process:

1. 1. First, the system checks if the email address is valid and follows the correct format. It also verifies that this email has not been used before by checking the database.

1. 2. The password is validated to ensure it meets security requirements. It must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, and one number.

1. 3. Once validated, the password is encrypted using a special technique called bcrypt hashing. The system never stores the actual password - only the encrypted version. This makes it impossible for anyone to see the original password even if they access the database.

1. 4. A new record is created in the users table with all the basic information like name, email, and encrypted password.

1. 5. Depending on whether the user is a student or faculty member, an additional record is created in either the students table or faculty table with role-specific information.

1. 6. Finally, a success message is sent back confirming the registration is complete.

### 4.3.2 Login Authentication Process

When a registered user tries to log in, the backend verifies their identity and provides access:

Authentication Steps:

1. 1. The system searches the database for a user with the provided email address.

1. 2. If the email exists, the system compares the provided password with the stored encrypted password using bcrypt verification. Even though the stored password is encrypted, bcrypt can verify if the provided password matches without decrypting it.

1. 3. If the password matches, the system generates a special token called a JWT (JSON Web Token) that contains the user's ID and role. This token is like a temporary digital ID card that expires after 24 hours.

1. 4. The system updates the last login time in the database to track when the user accessed the system.

1. 5. The token and user information are sent back to the frontend, which stores the token and uses it for all future requests. Every time the frontend needs something from the backend, it includes this token to prove the user is authenticated.

### 4.3.3 Access Control and Security

The backend implements role-based access control to ensure users can only access features appropriate for their role. Every request that comes from the frontend includes the JWT token. The backend checks this token to determine who is making the request and what role they have (student, supervisor, coordinator, or panel member). Based on this role, the backend either allows or denies access to specific features. For example, only coordinators can approve proposals, only supervisors can verify logbook entries, and students can only access their own information.



## 4.4 PHASE-WISE BUSINESS LOGIC

### 4.4.1 PHASE 0: Initiation & Proposal Submission

#### Process 1-2: Student Eligibility and Registration

Before students can register for FYP, the system needs to verify they are eligible. The backend performs an eligibility check based on specific criteria:

Eligibility Verification Logic:

- The system looks at the student's record in the database and checks several conditions. First, it verifies that the student has completed at least 6 semesters of their program. Second, it checks if their CGPA is at least 2.5 out of 4.0. Third, it confirms that all prerequisite courses have been completed. If all these conditions are met, the system marks the student as eligible by setting a flag in the database. Students who are not eligible receive a clear message explaining why they cannot register and what requirements they need to fulfill.

- When an eligible student registers for FYP, the backend creates a new group for them. If the student wants to work with partners, the system allows up to 3 students to join the same group. Each group gets a unique identification number that will be used throughout the FYP lifecycle. The system also sets the registration status to "registered" and records the current date as the registration date.

#### Process 3: Group Formation

Group formation involves bringing multiple students together under one project. The logic works as follows:

When students want to form a group, one student initiates the group creation and becomes the group leader. This student can then send invitations to other eligible students. The backend generates invitation codes that can be shared. When another student uses this code, the system verifies that the group has not exceeded the maximum size of 3 members, checks that the joining student is eligible, and ensures they are not already part of another group. If everything is valid, the system assigns the same group ID to the new member. All group members share equal ownership of the proposal and project, but the system keeps track of who initiated the group for administrative purposes.

#### Process 4-7: Proposal Submission

The proposal submission process involves multiple stages of validation and storage:

Proposal Draft Creation:

Students can save their proposal as a draft while working on it. The backend stores all the information - project title, problem statement, objectives, methodology, and expected outcomes - in the proposals table. The status is marked as "draft" which means it is not yet submitted for evaluation. Students can update this draft as many times as needed. Each time they make changes, the system overwrites the previous draft with the new information and updates the timestamp to track when the last modification was made.

Proposal Document Upload:

Along with the text information, students must upload a PDF document containing the complete proposal. When a file is uploaded, the backend performs several validations. It checks that the file is actually a PDF and not some other type. It verifies that the file size does not exceed 10 megabytes, as larger files would slow down the system. The backend then generates a unique filename using a combination of the document type, group ID, and current timestamp to prevent filename conflicts. The file is saved to a specific directory on the server organized by group ID for easy retrieval. Finally, the system calculates a checksum (a unique fingerprint of the file) to ensure the file is not corrupted and stores information about the upload in the documents table.

Final Submission:

When students are ready to submit their proposal for evaluation, they click the submit button. The backend performs comprehensive validation to ensure everything is complete. It checks that the title is between 10 and 500 characters, the problem statement has at least 100 characters, the objectives have at least 50 characters, the methodology has at least 100 characters, and a PDF document has been uploaded. If any required information is missing, the submission is rejected with a clear message about what needs to be completed. Once all validations pass, the system changes the proposal status from "draft" to "submitted", records the exact submission date and time, and calculates a deadline which is typically 30 days after submission. A notification is automatically sent to the FYP coordinator informing them that a new proposal is ready for review.

#### Process 8: Plagiarism Detection

Plagiarism checking is a critical automated process that happens in the background:

As soon as a proposal document is submitted, the backend triggers an automatic plagiarism check. The system creates a record in the plagiarism_reports table with a status of "processing". It then reads the PDF file and sends it to the Turnitin service through their programming interface. Turnitin is a specialized service that compares the document against billions of web pages, academic papers, and previously submitted student work. The backend receives a report ID from Turnitin and stores it for tracking. Since plagiarism checking takes time (usually 10-30 minutes), the backend sets up a periodic check that runs every 60 seconds to see if the report is ready. When Turnitin completes the analysis, the backend retrieves the similarity score (a percentage indicating how much of the content matches other sources) and stores it in the database. If the similarity score exceeds 25%, which indicates potentially problematic levels of copying, the system automatically sends an alert notification to the coordinator for review.

#### Process 9: Panel Assignment

The coordinator assigns faculty members to evaluate each proposal:

When the coordinator selects 2-3 faculty members to evaluate a proposal, the backend validates that these faculty members exist in the system and are available for evaluation duties. For each selected evaluator, the system creates a new record in the proposal_evaluations table with a status of "pending", indicating that the evaluation has not yet been completed. The backend then retrieves all the proposal details including the project title, abstract, and the uploaded PDF document. It prepares personalized email messages for each panel member containing the proposal information, attaches the PDF document, specifies the evaluation deadline, and includes a direct link to access the evaluation form. These emails are sent automatically through the system's email service. Finally, the proposal status is updated to "under_review" to indicate that the evaluation process has begun.

#### Process 10: Defense Scheduling

Scheduling proposal defense sessions requires careful conflict checking:

When the coordinator schedules a defense, they specify the date, time, location (room or online link), and panel members. Before confirming the schedule, the backend performs multiple conflict checks. It verifies that the student group does not already have another defense scheduled at the same time. It checks if any of the selected panel members have other commitments (classes or other defenses) during that time slot. It confirms that the specified room is not already booked for another event. If any conflicts are detected, the system returns detailed information about what conflicts exist so the coordinator can choose a different time or room. Once all checks pass, the system creates a defense record with all the scheduling details. For each panel member, it creates an assignment record specifying their role (chair, internal examiner, or observer). The backend generates calendar invitation files in standard ICS format that can be imported into any calendar application. Email notifications are sent to all participants - students receive instructions about preparation requirements and panel members receive defense details and responsibilities.



### 4.4.2 PHASE 1: Proposal Evaluation and Defense

#### Process 11-13: Proposal Evaluation Process

Panel members evaluate proposals using a structured rubric:

Each panel member accesses the proposal through their portal and fills out an evaluation form with scores for different criteria. The backend validates that each score is within the allowed range - Problem Clarity can be 0 to 20 points, Objectives Clarity 0 to 15 points, Methodology Soundness 0 to 25 points, Innovation and Feasibility 0 to 20 points, Literature Review 0 to 10 points, and Presentation Quality 0 to 10 points. The system automatically calculates the total score by adding all individual scores together, with a maximum possible total of 100 points. This total score, along with the evaluator's comments and recommendation (approve, reject, or request revision), is stored in the database with a timestamp recording when the evaluation was submitted. The system marks that this particular evaluator has completed their evaluation.

After each evaluation is submitted, the backend checks if all assigned panel members have completed their evaluations. If everyone has evaluated, the system calculates the average score across all evaluators. This average represents the overall evaluation result for the proposal. A notification is sent to the coordinator informing them that all evaluations are complete and the proposal is ready for final approval or rejection decision.

#### Process 14-15: Proposal Approval Workflow

The coordinator makes the final decision on proposals:

When the coordinator reviews a proposal for approval, the backend first verifies that certain conditions are met. It checks that all panel members have submitted their evaluations, calculates the average score to ensure it is at least 60 out of 100 (the passing threshold), and verifies that the plagiarism similarity score is below 25%. If all these conditions are satisfied, the coordinator can approve the proposal. The system then updates the proposal status to "approved", records the current date as the approval date, stores which coordinator approved it for accountability, and sends congratulatory notification emails to all group members informing them that their proposal has been approved and they can proceed to the next phase.

If the proposal does not meet the requirements - perhaps the average score is too low, plagiarism is too high, or the coordinator finds other issues - it can be rejected or sent back for revision. When rejected, the status becomes "rejected" and students receive detailed feedback explaining the reasons. When revision is required, students can make corrections and resubmit. The system tracks how many times a proposal has been revised and allows a maximum of 2 revisions. If a proposal fails after 2 revision attempts, it is permanently rejected and students must develop a completely new proposal.



### 4.4.3 PHASE 2: Supervisor Allocation

#### Process 16-18: Automatic Supervisor Assignment

The system uses an intelligent algorithm to match students with appropriate supervisors:

Algorithm Logic:

The automatic assignment process begins by gathering information about all approved proposals that do not yet have supervisors assigned. For each of these groups, the system extracts the project domain and key topics from the proposal. Simultaneously, it retrieves a list of all faculty members who are marked as available for supervision and have not reached their maximum supervision capacity (typically 5 groups per supervisor).

For each student group, the system calculates a match score with every available faculty member. This score is determined by comparing the project domain and topics with each faculty member's expertise areas, which are stored in the database as a list of specializations. The matching process looks for keyword overlaps and related terms. For example, if a project is about "Machine Learning for Medical Diagnosis" and a faculty member's expertise includes "Artificial Intelligence", "Healthcare Systems", and "Data Analysis", the system recognizes these as related topics and assigns a high match score. The match score is calculated as a percentage, where 100% means perfect alignment of interests and 0% means no common ground.

Once match scores are calculated for all group-faculty combinations, the system sorts the potential supervisors for each group from highest to lowest match score. It then assigns each group to the faculty member with the highest match score who has not yet exceeded their maximum load. As assignments are made, the system keeps track of how many groups each faculty member now supervises.

After completing initial assignments, the backend performs a load balancing check. It calculates the number of groups assigned to each faculty member and identifies if anyone has significantly more groups than others. If one supervisor has 5 groups while another has only 1, and there are students whose projects could reasonably fit either supervisor's expertise, the system may redistribute some assignments to create a more balanced workload. This ensures fairness and prevents any single faculty member from being overwhelmed.

The algorithm results are presented to the coordinator as a proposed assignment list showing each group matched with a recommended supervisor and the match score percentage. The coordinator can accept these automated suggestions or manually adjust them if they have specific knowledge about faculty availability or expertise that the system might not capture.

#### Process 19-20: Finalizing Supervisor Assignments

Once assignments are confirmed, the system updates all relevant records:

For each approved assignment, the backend creates a new record in the supervision_assignments table linking the group to their supervisor. The assignment date is recorded as the current date, and the status is set to "active" indicating ongoing supervision. The system increments the supervisor's current supervision count by one for each group assigned to them. Email notifications are prepared for both students and supervisors. Students receive a message introducing their supervisor, providing contact information (email and office location), and explaining the next steps in the FYP process. Supervisors receive details about their new group members, the project title and abstract, and expectations for their supervisory role. This ensures everyone is informed and can begin their working relationship promptly.



### 4.4.4 PHASE 3: SRS Development and Documentation

#### Process 21-25: SRS Document Management

Students submit and iterate on Software Requirements Specification documents:

The SRS phase follows a similar pattern to proposal submission but with version control. When students upload an SRS document, the system checks if this is their first submission or an updated version. For first submissions, a new document record is created with version number 1. For subsequent uploads, the system increments the version number and stores both the new and old files. This version history allows supervisors and coordinators to see how the document has evolved over time and whether students are addressing feedback.

Each SRS upload automatically triggers a plagiarism check similar to proposals. The document is sent to Turnitin for analysis, and the similarity score is stored. Supervisors receive notifications when students submit SRS documents so they can review them promptly. The supervisor can provide feedback through comments, and based on this feedback, they can either approve the SRS or request revisions. When approved, the document status changes to "approved" and students can proceed to development. If revisions are needed, students can upload a new version with the requested changes. The system maintains a complete audit trail of all versions, feedback, and approval decisions.



### 4.4.5 PHASE 4: Development and Supervision Progress Tracking

#### Process 26-29: Logbook Management

Regular supervisor meetings are documented through a digital logbook system:

Creating Logbook Entries:

After each meeting with their supervisor, students create a logbook entry documenting what was discussed. The backend validates that the meeting date is not in the future (you cannot have meetings that have not happened yet). It checks that the meeting duration is reasonable - between 15 minutes and 3 hours - as very short or very long meetings are unusual and might indicate data entry errors. The discussion summary must be substantial, with at least 50 characters, to ensure students provide meaningful documentation rather than just quick notes.

Students can list multiple action items that came out of the meeting. These are stored as a structured list in the database, making it easy to track what tasks were assigned and whether they were completed. The student must also provide a digital signature, which is captured as an image and stored in the database. This signature serves as the student's confirmation that the information in the logbook entry is accurate. When the entry is first created, it is marked as "not verified" because the supervisor has not yet confirmed it.

Supervisor Verification Process:

Supervisors review pending logbook entries through their portal. They can read the complete meeting details including agenda, discussion summary, and action items. If the information is accurate, the supervisor provides their feedback about the student's progress, signs digitally using their own signature, and marks the entry as verified. The backend updates the entry status to "verified", stores the supervisor's signature and feedback, and records the verification timestamp.

An important side effect of verification is that the system automatically updates the supervision assignment statistics. It increments the total meeting count by one and updates the date of the most recent meeting. These statistics are used later to evaluate whether students are maintaining regular contact with their supervisors, which is a requirement for successful FYP completion.

#### Process 30-33: Progress Monitoring

The system continuously calculates and updates student progress metrics:

Progress calculation is a complex process that considers multiple factors. The system maintains a checklist of major milestones that each group must complete: proposal approval, supervisor assignment, SRS approval, regular meetings (minimum 10), initial defense, midterm defense, testing completion, documentation finalization, and final defense. Each milestone has a binary status - either completed or not completed.

To calculate overall progress percentage, the backend counts how many milestones have been completed and divides by the total number of milestones. For example, if a group has completed 5 out of 10 milestones, their progress is 50%. This percentage is updated in real-time whenever a milestone status changes - such as when a proposal is approved or a defense is passed.

The system also tracks which phase each group is currently in based on their milestone completion. If the proposal is approved but SRS is not yet done, they are in Phase 3. If SRS is approved and they are having regular meetings, they are in Phase 4, and so on. This phase information helps coordinators and administrators get a quick overview of where each group stands in the FYP timeline.

#### Process 34-35: GitHub Integration

The system tracks code development activity through GitHub integration:

Groups provide their GitHub repository URL during project setup. When anyone (student, supervisor, or coordinator) wants to view development progress, the backend communicates with GitHub through their programming interface. It requests information about all code commits made in the last 90 days. A commit is essentially a save point where students record changes they made to the code.

The backend processes this commit data in several ways. It counts the total number of commits to show overall activity level. It analyzes commits by contributor to show how much work each group member is doing - this is important for identifying if one student is doing all the work while others are not contributing. It organizes commits by date to create a timeline chart showing development activity over time. Supervisors and coordinators can see if students are working consistently throughout the semester or if they are cramming all their work at the last minute, which is a warning sign.

To prevent overwhelming the GitHub service with too many requests and to speed up the system, the backend stores (caches) this commit information for one hour. If someone views the GitHub statistics and then another person looks at them 10 minutes later, the system just shows the cached data rather than fetching fresh data from GitHub. The cache automatically expires after one hour, ensuring the data is never more than an hour old.



### 4.4.6 PHASE 5-9: Defense Sessions and Final Grading

#### Process 36-42, 51-57: Defense Evaluation Process

Defense evaluations follow a consistent pattern across all defense types (initial, midterm, and final):

Panel Member Evaluation:

During or immediately after a defense session, each panel member submits their evaluation scores. The backend validates that all scores are within their allowed ranges: Presentation Quality can be 0-20 points, Technical Content 0-30 points, Demonstration 0-20 points, Documentation 0-20 points, and Question & Answer Performance 0-10 points. The system calculates the total score by adding these five components together, with a maximum possible score of 100 points.

Panel members also provide written comments about the presentation and recommendations for improvement. All this information - scores, comments, and recommendations - is stored in the defense_scores table with a timestamp recording exactly when the evaluation was submitted. The system marks that this particular panel member has completed their evaluation duties for this defense.

Score Compilation and Weighting:

Once all panel members have submitted their evaluations, the backend performs score compilation. For proposal, initial, and midterm defenses, all panel member scores are weighted equally - each evaluator's score counts the same. The system calculates a simple average by adding all scores together and dividing by the number of evaluators.

Final defenses use a different weighting scheme because they include an external examiner from outside the university. The external examiner's score carries 40% of the total weight, while the remaining 60% is divided equally among internal panel members. For example, in a final defense with one external examiner and two internal examiners, the external score is multiplied by 0.4, each internal score is multiplied by 0.2, and these weighted scores are added together to get the overall defense score.

Result Determination:

Based on the final compiled score, the system determines the defense result. If the score is 60 or above, the result is "pass". If the score is between 50 and 59, the result is "conditional pass" which means students passed but need to address certain concerns or complete additional work. If the score is below 50, the result is "fail". These results are stored in the defense record along with a summary of panel feedback. The defense status is updated to "completed" to indicate the evaluation process is finished. Notification emails are sent to students informing them of their defense results and any next steps they need to take.

#### Process 58-60: Final Grade Compilation

At the end of the FYP, all scores are compiled into a final grade:

Grade Calculation Process:

The backend gathers scores from multiple sources for each student. It retrieves the proposal defense score (worth 10% of the final grade), the SRS document score (10%), supervisor evaluation score (20%), initial defense score (10%), midterm defense score (15%), final defense score (25%), and final thesis/documentation score (10%). Each of these components is multiplied by its weight percentage and all weighted scores are added together to produce a final score out of 100.

For example, if a student has: Proposal Defense = 85, SRS = 90, Supervisor = 80, Initial Defense = 75, Midterm Defense = 82, Final Defense = 88, and Thesis = 85, the calculation would be: (85×0.10) + (90×0.10) + (80×0.20) + (75×0.10) + (82×0.15) + (88×0.25) + (85×0.10) = 8.5 + 9.0 + 16.0 + 7.5 + 12.3 + 22.0 + 8.5 = 83.8 out of 100.

Letter Grade Assignment:

The numerical score is converted to a letter grade using a predefined scale. Scores of 85 and above receive an A grade. Scores from 80 to 84 receive B+. Scores from 75 to 79 receive B. Scores from 70 to 74 receive C+. Scores from 65 to 69 receive C. Any score below 65 is failing and receives an F grade. Both the numerical score and letter grade are stored in the database for each student.

Grade Finalization:

When the coordinator finalizes all grades, the system performs a final validation to ensure every student has scores for all required components. It then locks all grade records to prevent any further changes, ensuring the integrity of the grading process. The system generates PDF certificates for all passing students showing their final grade and project title. Completion emails are sent to all students informing them that their FYP has been graded and where they can view their results. Finally, all FYP records are archived for long-term storage and future reference.



## 4.5 FILE AND DOCUMENT HANDLING

File Upload Processing:

When any file (proposal, SRS, thesis, presentation) is uploaded, the backend follows a secure and organized process. It first validates that the file is actually a PDF and not some other file type that someone renamed to have a .pdf extension - this is done by checking the file's internal structure. It verifies the file size is within acceptable limits (10MB for most documents, 50MB for final thesis). The backend generates a unique filename that cannot conflict with other files by combining the document type, group number, and exact timestamp down to the second. It creates a folder structure organized by group ID so each group's documents are stored together. The file is saved to this location on the server. A cryptographic checksum is calculated for the file, which is like a unique fingerprint that can verify the file has not been corrupted or tampered with. All information about the upload (filename, size, location, checksum, uploader, date) is stored in the documents table.

File Retrieval and Download:

When someone needs to download or view a document, the backend first checks that the requesting user has permission to access that particular file. Students can only access their own group's documents, supervisors can access their assigned groups' documents, and coordinators can access all documents. If permission is granted, the system locates the file using the stored file path, verifies the file still exists and is not corrupted by checking its checksum, and sends it to the user's browser. The browser either displays the PDF directly or prompts the user to save it to their computer.

## 4.6 EMAIL NOTIFICATION SYSTEM

The backend includes a comprehensive email notification system that keeps all users informed about important events:

Notification Triggers:

Email notifications are triggered automatically by various system events. When a proposal is submitted, emails go to the coordinator. When panel members are assigned, emails go to those faculty members. When a defense is scheduled, emails go to students and panel members. When a supervisor verifies a logbook entry, an email goes to the students. When evaluation results are available, emails go to students. These automatic notifications ensure timely communication without requiring anyone to manually send emails.

Email Composition and Sending:

For each notification, the backend prepares a personalized email message. It includes the recipient's name, specific details about the event (like proposal title, defense date, or evaluation result), and clear action items explaining what the recipient should do next. Links are included to relevant pages in the system where users can take required actions. The email is formatted professionally with proper headers and formatting. It is then sent through the university's email server using SMTP protocol. Every email sent is logged in the email_logs table recording who received it, when it was sent, and whether sending succeeded or failed. If an email fails to send, the system can retry automatically and administrators can see which notifications were not successfully delivered.

## 4.7 EXTERNAL SERVICE INTEGRATIONS

Turnitin Plagiarism Service:

The backend communicates with Turnitin's service to check documents for plagiarism. When a document needs checking, the backend reads the PDF file and converts it to a format Turnitin can process. It sends this data to Turnitin's servers along with metadata like document title and author information. Turnitin responds with a report ID which the backend stores. Since plagiarism analysis takes time, the backend periodically checks back with Turnitin using this report ID to see if the analysis is complete. When finished, Turnitin provides a detailed report including the similarity percentage and a URL where users can view the full report showing which parts of the document match other sources. All this information is stored in the plagiarism_reports table.

GitHub API Integration:

For tracking code development, the backend uses GitHub's programming interface. It sends requests to GitHub asking for commit history from a specific repository. GitHub responds with a list of all commits including who made each commit, when it was made, and what changes were included. The backend processes this raw data into useful statistics like total commits, commits per person, and commits over time. This information helps supervisors and coordinators monitor whether students are actively working on their projects and whether work is distributed fairly among group members.

--- END OF BACKEND SPECIFICATION ---



- 5. DATABASE SPECIFICATION (MySQL)

- 6. NON-FUNCTIONAL REQUIREMENTS

- 7. TECHNOLOGY STACK

- 8. PROJECT TIMELINE

- 9. APPENDIX



# 1. INTRODUCTION

## 1.1 Purpose

This Software Requirements Specification (SRS) provides complete implementation details for the FYP Management System. The document is organized into three independent sections: Frontend (React.js), Backend (Python Flask), and Database (MySQL), allowing development teams to work simultaneously on different components.

## 1.2 Scope

The FYP Management System automates the complete lifecycle of Final Year Projects at Bahria University, managing 60 distinct processes organized into 9 phases:

- • Phase 0: Initiation & Proposal (Processes 1-10)

- • Phase 1: Proposal Defense (Processes 11-15)

- • Phase 2: Supervisor Allocation (Processes 16-20)

- • Phase 3: SRS Development (Processes 21-25)

- • Phase 4: Development & Supervision (Processes 26-35)

- • Phase 5: Initial Defense (Processes 36-40)

- • Phase 6: Midterm Defense (Processes 41-45)

- • Phase 7: Final Development & Testing (Processes 46-50)

- • Phase 8: Final Defense Preparation (Processes 51-55)

- • Phase 9: Final Defense & Grading (Processes 56-60)

## 1.3 Definitions

- • FYP - Final Year Project

- • API - Application Programming Interface

- • JWT - JSON Web Token for authentication

- • CRUD - Create, Read, Update, Delete operations

## 1.4 Document Organization

Section 3 (Frontend): Complete for React.js developers - all pages, components, and UI details
Section 4 (Backend): Complete for Flask developers - all APIs, business logic, and integrations
Section 5 (Database): Complete for MySQL administrators - all tables, columns, and relationships



# 2. OVERALL DESCRIPTION

## 2.1 Product Perspective

Three-tier architecture: Frontend (React.js SPA) communicates with Backend (Flask REST API) which manages Data (MySQL Database). Each tier operates independently with clear interfaces.

## 2.2 User Roles

- • Students: 60-80 users managing proposals, logbooks, documents

- • Supervisors: 15-20 faculty monitoring student progress

- • Coordinator: 1-2 administrators managing entire system

- • Panel Members: 20-30 faculty evaluating defenses



# 3. FRONTEND SPECIFICATION (React.js)

This section provides COMPLETE frontend implementation details. All pages, components, features, and user interactions are described here for React.js developers.

## 3.1 Frontend Technology Stack

- • React.js 18+ - Core UI framework

- • React Router v6 - Client-side routing

- • Redux Toolkit - State management

- • Axios - HTTP client for API calls

- • Material-UI - UI component library

- • Tailwind CSS - Styling

- • Chart.js - Data visualization

- • React Hook Form - Form handling



## 3.2 AUTHENTICATION PAGES

### 3.2.1 Login Page

Route: /login

Purpose: User authentication and system entry

Components:

- • Email input field with validation

- • Password input field with show/hide toggle

- • Remember Me checkbox

- • Login button with loading spinner

- • Forgot Password link

- • Register link for new users

Features:

- • Email format validation (university email)

- • Error messages for invalid credentials

- • Auto-redirect to role-based dashboard after login

- • Loading state during authentication

State Variables:

- • email: string - user email input

- • password: string - user password input

- • isLoading: boolean - shows loading spinner

- • error: string - displays error message

API Integration:

- • POST /api/auth/login - Send credentials

- • Receive JWT token and user data

- • Store token in localStorage

- • Navigate to dashboard based on role

### 3.2.2 Register Page

Route: /register

Form Fields:

- • First Name, Last Name

- • Email (university email)

- • Password with strength indicator

- • Confirm Password

- • Role selection (Student/Faculty)

- • Registration Number (for students)

- • Employee ID (for faculty)

API Integration:

- • POST /api/auth/register



## 3.3 STUDENT PORTAL PAGES

### 3.3.1 Student Dashboard

Route: /student/dashboard

Purpose: Overview of FYP status and quick access

Widgets:

- • Welcome message with student name

- • Progress percentage card showing overall completion

- • Upcoming deadlines widget (next 5 deadlines)

- • Today's tasks list (3-5 pending tasks)

- • Study hours this week card

- • Defense countdown timer (if defense scheduled)

- • Supervisor info card (name, email, office)

- • Group members card

- • Recent notifications feed

- • Quick action buttons (Add Task, Submit Document, View Schedule)

Charts:

- • Weekly study hours line chart

- • Task completion pie chart

API Calls:

- • GET /api/students/:id/progress - Progress data

- • GET /api/students/:id/timeline - Upcoming deadlines

- • GET /api/students/:id/notifications - Recent notifications

- • GET /api/students/:id/supervisor - Supervisor info



### 3.3.2 Proposal Submission Page

Route: /student/proposal/submit

Purpose: Submit FYP proposal with all details

Related Processes: 4-7

Form Structure (Multi-Step):

Step 1 - Project Information:

- • Project Title input (500 characters max)

- • Domain/Category dropdown

- • Keywords tags input

Step 2 - Problem & Objectives:

- • Problem Statement textarea (rich text editor)

- • Objectives textarea

- • Character counter for each field

Step 3 - Methodology:

- • Methodology textarea

- • Expected Outcomes textarea

- • Technologies to be used (chips input)

Step 4 - Document Upload:

- • PDF upload area (drag and drop)

- • File validation (PDF only, max 10MB)

- • Preview uploaded file

- • Final review summary

Additional Features:

- • Progress indicator showing current step (1/4, 2/4, etc.)

- • Save as Draft button (available on all steps)

- • Next/Previous navigation buttons

- • Auto-save every 30 seconds

- • Validation on each step before proceeding

- • Confirmation dialog before final submission

- • Success message with proposal ID after submission

Validation Rules:

- • Title: Required, 10-500 characters

- • Problem Statement: Required, min 100 characters

- • Objectives: Required, min 50 characters

- • Methodology: Required, min 100 characters

- • PDF: Required, PDF format only, max 10MB

State Management:

- • currentStep: number (1-4)

- • formData: object with all fields

- • uploadedFile: File object

- • errors: object with field-level errors

- • isDraft: boolean

- • isSubmitting: boolean

API Calls:

- • POST /api/proposals - Create draft proposal

- • PUT /api/proposals/:id - Update draft

- • POST /api/proposals/:id/submit - Final submission

- • POST /api/documents/upload - Upload PDF



### 3.3.3 Proposal Status Page

Route: /student/proposal/status

Purpose: Track proposal evaluation and approval

Related Processes: 8-15

Components:

- • Status timeline showing proposal journey

- • Current status badge (Draft/Submitted/Under Review/Approved/Rejected)

- • Proposal details card (title, submission date, deadline)

- • Plagiarism report card with similarity percentage

- • Panel members list with evaluation status

- • Evaluation scores table (if evaluated)

- • Comments section showing faculty feedback

- • Download proposal PDF button

- • View plagiarism report button

- • Submit revision button (if revision required)

Status Timeline Steps:

1. Draft → 2. Submitted → 3. Under Review → 4. Evaluated → 5. Approved/Rejected

Color Coding:

- • Green: Approved

- • Yellow: Under Review, Revision Required

- • Red: Rejected

- • Blue: Submitted

- • Gray: Draft

API Calls:

- • GET /api/proposals/group/:groupId - Get proposal

- • GET /api/proposals/:id/evaluations - Get scores

- • GET /api/proposals/:id/plagiarism - Plagiarism report

- • GET /api/proposals/:id/comments - Faculty comments



### 3.3.4 Logbook Page

Route: /student/logbook

Purpose: Maintain supervisor meeting records

Related Processes: 30-31

Main Components:

- • Add Entry button (floating action button)

- • Timeline view of all entries (chronological)

- • Filter controls (All/Verified/Pending)

- • Search bar for entries

- • Meeting count statistics card

- • Export to PDF button

Entry Card Display:

- • Meeting date and time

- • Duration badge

- • Agenda heading

- • Discussion summary (collapsible)

- • Action items list

- • Verification status badge (Pending/Verified)

- • Supervisor feedback (if verified)

- • Edit/Delete buttons (only for unverified)

Add/Edit Entry Modal:

Form Fields:

- • Meeting Date (date picker)

- • Meeting Time (time picker)

- • Duration (hours and minutes)

- • Agenda (textarea)

- • Discussion Summary (textarea, required)

- • Action Items (dynamic list with add/remove)

- • Attachments (optional file upload)

- • Digital Signature pad

- • Submit button

Validation:

- • Meeting Date: Cannot be future date

- • Duration: 15-180 minutes

- • Discussion Summary: Required, min 50 characters

- • Signature: Required before submission

API Calls:

- • GET /api/logbook/student/:id - Get all entries

- • POST /api/logbook/entries - Create entry

- • PUT /api/logbook/entries/:id - Update entry

- • DELETE /api/logbook/entries/:id - Delete entry



### 3.3.5 Defense Schedule Page

Route: /student/defense

Purpose: View scheduled defenses

Related Processes: 10, 36, 42, 52

Main View:

- • Defense calendar (monthly view)

- • Defense date highlighted on calendar

- • Countdown timer to next defense (days, hours, minutes)

- • Defense details card

- • Panel members list with photos

- • Preparation checklist

- • Past defenses history

Defense Details Card:

- • Defense type badge (Proposal/Initial/Midterm/Final)

- • Date and time

- • Venue (room number or Zoom link)

- • Duration (45 minutes)

- • Status (Scheduled/Completed)

- • Copy Zoom link button

- • Add to Calendar button (downloads ICS file)

Panel Members List:

- • Member name and role (Chair/Internal/External/Supervisor)

- • Profile photo

- • Designation

- • Email contact

Preparation Checklist:

- • Upload presentation (48 hours before)

- • Upload documentation

- • Test demo environment

- • Review panel feedback

- • Test Zoom connection

- • Each item has checkbox

API Calls:

- • GET /api/defenses/student/:studentId - All defenses

- • GET /api/defenses/:id - Defense details

- • GET /api/defenses/:id/panels - Panel members



### 3.3.6 Documents Page

Route: /student/documents

Purpose: Manage all project documents

Related Processes: 21-25, 46-50

Main Layout:

- • Upload Document button (top right)

- • Filter sidebar (by type, status, date)

- • Search bar

- • View toggle (Grid/List view)

- • Sort dropdown (Date/Name/Size)

- • Documents grid/list

Document Card (in Grid View):

- • Document type icon and badge

- • Document name (truncated)

- • Upload date

- • File size

- • Version number

- • Status badge (Draft/Submitted/Approved/Rejected)

- • Plagiarism score (if checked)

- • Action buttons (Download, Preview, Delete, Versions)

Document Types:

- • Proposal

- • SRS

- • Thesis Draft

- • Thesis Final

- • Presentation

- • Logbook

- • Other

Upload Modal:

- • Document Type selector

- • Drag-and-drop upload area

- • File browser button

- • Description textarea (optional)

- • Version notes textarea

- • Mark as Final checkbox

- • Upload progress bar

- • Upload button

Preview Modal:

- • PDF viewer embedded

- • Page navigation

- • Zoom controls

- • Download button

Version History Drawer:

- • List of all versions

- • Version number, date, uploader

- • Version notes display

- • Download specific version button

API Calls:

- • GET /api/documents/group/:groupId - All documents

- • POST /api/documents/upload - Upload document

- • GET /api/documents/:id/download - Download document

- • DELETE /api/documents/:id - Delete document

- • GET /api/documents/:id/versions - Version history



### 3.3.7 Progress Tracking Page

Route: /student/progress

Purpose: Visual representation of FYP progress

Related Processes: 32-33

Main Components:

- • Overall progress bar (0-100%)

- • Phase timeline (9 phases with checkmarks)

- • Milestone checklist

- • Progress charts section

- • GitHub integration widget

- • Meeting statistics card

- • Study hours widget

Phase Timeline:

- • 9 horizontal steps/circles

- • Completed phases: Green with checkmark

- • Current phase: Blue/pulsing

- • Future phases: Gray/disabled

- • Click phase to see details

Milestone Checklist:

- • Proposal Approved

- • Proposal Defense Passed

- • Supervisor Assigned

- • SRS Approved

- • Regular Meetings (10+ meetings)

- • Initial Defense Passed

- • Midterm Defense Passed

- • Testing Completed

- • Final Documents Submitted

- • Final Defense Passed

GitHub Widget:

- • Repository name and link

- • Total commits count

- • Commits graph (last 30 days)

- • Contributors list with commit counts

- • Recent commits list (last 5)

Charts:

- • Progress Trend Line Chart (weekly completion over time)

- • Document Status Pie Chart (submitted vs pending)

API Calls:

- • GET /api/students/:id/progress - Progress metrics

- • GET /api/students/:id/timeline - Milestone data

- • GET /api/github/:groupId/commits - GitHub stats



### 3.3.8 Profile Page

Route: /student/profile

Purpose: Manage personal information

Components:

- • Profile picture with upload button

- • Personal info form (name, email, phone)

- • Academic info (registration, program, semester, CGPA)

- • Change password section

- • Notification preferences

- • Save changes button

API Calls:

- • GET /api/students/:id - Get profile

- • PUT /api/students/:id - Update profile

- • POST /api/auth/change-password - Change password



## 3.4 SUPERVISOR PORTAL PAGES

### 3.4.1 Supervisor Dashboard

Route: /supervisor/dashboard

Purpose: Overview of all assigned students

Widgets:

- • Total Students card (count of assigned groups)

- • Average Progress card (average across all students)

- • Pending Evaluations card (awaiting scores)

- • Alerts widget (students needing attention)

- • Upcoming Meetings calendar widget

- • Recent Activity feed

- • Pending Logbook Verifications list

Quick Actions:

- • View All Students button

- • Review Logbooks button

- • Schedule Meeting button

API Calls:

- • GET /api/supervision/supervisor/:id/students - Get all assigned students

- • GET /api/logbook/entries?status=pending - Pending verifications

### 3.4.2 My Students Page

Route: /supervisor/students

Purpose: List all assigned student groups

Layout:

- • View toggle (Grid/List)

- • Filter bar (Progress level, Phase, Status)

- • Search box

- • Sort dropdown (Name, Progress, Last Meeting)

- • Student cards/rows

Student Card (Grid View):

- • Group members names

- • Project title

- • Progress bar with percentage

- • Current phase badge

- • Last meeting date

- • Total meetings count

- • Alert badge (if low progress)

- • Action buttons (View Details, Schedule Meeting)

API Calls:

- • GET /api/supervision/supervisor/:id/students - Get students with filters

### 3.4.3 Student Progress Page

Route: /supervisor/student/:id

Purpose: Detailed view of individual student

Student Header:

- • Student names

- • Project title

- • Registration numbers

- • Contact emails

Progress Section:

- • Overall completion percentage

- • Phase timeline

- • Milestone checklist

GitHub Activity:

- • Repository link

- • Commits graph (last 60 days)

- • Recent commits list

Meeting History:

- • Table of all logbook entries

- • Columns: Date, Duration, Summary, Verified

- • Click row to expand details

Documents:

- • List of all uploaded documents

- • Download buttons

Defenses:

- • Upcoming defenses

- • Past defense results

Action Buttons:

- • Add Feedback button

- • Schedule Meeting button

- • Email Student button

API Calls:

- • GET /api/students/:id - Student details

- • GET /api/supervision/progress/:studentId - Progress data

- • GET /api/github/:groupId/commits - GitHub data

- • GET /api/logbook/student/:id - Meeting history

### 3.4.4 Logbook Review Page

Route: /supervisor/logbook/:studentId

Purpose: Review and verify logbook entries

Layout:

- • Filter tabs (All/Verified/Pending)

- • Date range filter

- • Search bar

- • Entries timeline

- • Statistics card (total entries, verification rate)

Entry Card:

- • Meeting date and time

- • Duration badge

- • Agenda

- • Discussion summary (collapsible)

- • Action items list

- • Student signature preview

- • Verification status

- • Verify/Add Feedback button (if pending)

Verification Modal:

- • Entry details (read-only)

- • Supervisor Feedback textarea

- • Digital Signature pad

- • Verify button

- • Reject button (with reason)

API Calls:

- • GET /api/logbook/student/:id - Get all entries

- • POST /api/logbook/entries/:id/verify - Verify entry

### 3.4.5 Evaluation Page

Route: /supervisor/evaluate/:proposalId

Purpose: Evaluate proposals and SRS documents

Layout:

- • Document viewer (left side, 60% width)

- • Evaluation form (right side, 40% width)

Document Viewer:

- • PDF embedded viewer

- • Page navigation

- • Zoom controls

- • Download button

Evaluation Form (Proposal):

- • Problem Clarity score input (0-20)

- • Objectives Clarity score input (0-15)

- • Methodology Soundness score input (0-25)

- • Innovation/Feasibility score input (0-20)

- • Literature Review score input (0-10)

- • Presentation Quality score input (0-10)

- • Total Score display (auto-calculated, out of 100)

- • Comments textarea

- • Recommendation dropdown (Approve/Reject/Revision)

- • Submit Evaluation button

API Calls:

- • GET /api/proposals/:id - Get proposal details

- • POST /api/proposals/:id/evaluate - Submit evaluation

- • GET /api/documents/:id/download - View document



## 3.5 COORDINATOR PORTAL PAGES

### 3.5.1 Coordinator Dashboard

Route: /coordinator/dashboard

Purpose: System-wide overview and analytics

Statistics Cards (Top Row):

- • Total Students

- • Total Groups

- • Proposals Submitted

- • Defenses Scheduled

Charts:

- • Phase Distribution Pie Chart (students per phase)

- • Progress Trend Line Chart (weekly average)

- • Grade Distribution Histogram

- • Supervisor Load Bar Chart

Recent Activity Feed:

- • Recent proposal submissions

- • Recent defense completions

- • Recent document uploads

- • System notifications

API Calls:

- • GET /api/coordinator/statistics - Get all stats

- • GET /api/coordinator/analytics - Get chart data

### 3.5.2 Proposal Management Page

Route: /coordinator/proposals

Purpose: Review and approve proposals

Table Columns:

- • Checkbox (for bulk selection)

- • Group ID

- • Project Title

- • Submission Date

- • Status badge

- • Plagiarism Score badge (color-coded)

- • Panel Status (Assigned/Pending)

- • Evaluation Progress (e.g., 2/3 evaluated)

- • Actions dropdown (View, Assign Panel, Approve, Reject)

Filters:

- • Status filter (All/Submitted/Under Review/Approved/Rejected)

- • Date range filter

- • Search by title or group

Bulk Actions:

- • Assign Panel to Selected

- • Send Reminder to Panel

- • Export Selected

Assign Panel Modal:

- • Proposal title display

- • Project domain display

- • Faculty multi-select dropdown (filterable)

- • Expertise match indicator per faculty

- • Selected panel members list (2-3 required)

- • Auto-suggest button (AI matching)

- • Assign button

View Proposal Modal:

- • Proposal details (full text)

- • PDF viewer

- • Plagiarism report section

- • Evaluations section (scores from each panel member)

- • Approve/Reject buttons

API Calls:

- • GET /api/proposals - Get all with filters

- • POST /api/proposals/:id/panels - Assign panel

- • POST /api/proposals/:id/approve - Approve proposal

- • POST /api/proposals/:id/reject - Reject proposal

### 3.5.3 Defense Management Page

Route: /coordinator/defenses

Purpose: Schedule and manage defenses

Calendar View:

- • Full calendar component (monthly view)

- • Defense blocks on dates

- • Color-coded by defense type

- • Click date to add defense

- • Click defense block to edit

- • Week/Day view toggle

Add/Edit Defense Modal:

- • Select Group dropdown

- • Defense Type dropdown (Proposal/Initial/Midterm/Final)

- • Date picker

- • Time picker

- • Duration input (default 45 minutes)

- • Room dropdown (with availability check)

- • Zoom link input (optional)

- • Panel members multi-select

- • Panel roles assignment (Chair, Internal, External, Supervisor)

- • Conflict warnings display

- • Schedule button

Conflict Detection:

- • Student already has defense at this time

- • Panel member has another defense

- • Room is booked

- • Conflicts shown in red

Sidebar:

- • Unscheduled groups list

- • Drag group to calendar to quick-schedule

- • Upcoming defenses list (next 7 days)

API Calls:

- • GET /api/defenses - Get all defenses

- • POST /api/defenses - Create defense

- • PUT /api/defenses/:id - Update defense

- • POST /api/defenses/:id/panels - Assign panel

- • GET /api/faculty/availability - Check availability

### 3.5.4 Supervisor Allocation Page

Route: /coordinator/allocation

Purpose: Assign supervisors to groups

Layout (Split View):

Left Side - Unassigned Groups:

- • List of groups needing supervisors

- • Group info: members, project title, domain

- • Drag handle for manual assignment

Right Side - Available Supervisors:

- • Faculty cards

- • Name, designation, expertise areas

- • Current load (X/5 groups)

- • Load bar indicator

- • Drop zone for drag assignments

Top Controls:

- • Run Auto-Assignment button

- • Filter supervisors (by expertise, availability)

- • Save Assignments button

- • Reset button

Auto-Assignment Results:

- • Proposed assignments table

- • Group → Supervisor mapping

- • Match score percentage

- • Accept/Modify buttons

Load Balancing Chart:

- • Bar chart showing supervisor workload

- • Updates in real-time as assignments made

API Calls:

- • GET /api/students?unassigned=true - Unassigned groups

- • GET /api/faculty?available=true - Available supervisors

- • POST /api/supervision/auto-assign - Run algorithm

- • POST /api/supervision/assignments - Save assignments

### 3.5.5 Grade Management Page

Route: /coordinator/grades

Purpose: Compile final grades

Table Columns:

- • Student Name

- • Registration Number

- • Proposal Defense (10%)

- • SRS (10%)

- • Supervisor (20%)

- • Initial Defense (10%)

- • Midterm Defense (15%)

- • Final Defense (25%)

- • Final Thesis (10%)

- • Total (100%)

- • Letter Grade

- • Status (Complete/Incomplete)

Features:

- • Auto-calculated totals

- • Auto-assigned letter grades

- • Color-coded cells (red for missing)

- • Editable cells for manual adjustments

- • Sort by any column

- • Filter by grade, status

- • Search by name/registration

Grade Distribution Chart:

- • Bar chart showing count per grade (A, B+, B, C, F)

Actions:

- • Export as CSV button

- • Export as Excel button

- • Export as PDF button

- • Finalize Grades button (locks all grades)

API Calls:

- • GET /api/coordinator/grades - Get all grades

- • PUT /api/grades/:studentId - Update grade

- • POST /api/grades/finalize - Lock all grades



## 3.6 PANEL MEMBER PORTAL PAGES

### 3.6.1 Panel Dashboard

Route: /panel/dashboard

Purpose: View assigned evaluations

Components:

- • Assigned Defenses card (count)

- • Pending Evaluations card (count)

- • Upcoming defenses list (next 7 days)

- • Calendar widget showing defense dates

### 3.6.2 Defense Evaluation Page

Route: /panel/evaluate/:defenseId

Purpose: Submit defense scores

Student Information Section:

- • Student names

- • Project title

- • Defense type badge

- • Defense date and time

Document Access:

- • Download Proposal button

- • Download Thesis button

- • Download Presentation button

- • View GitHub Repository link

Evaluation Form (Defense):

- • Presentation Quality (0-20)

- • Technical Content (0-30)

- • Demonstration (0-20)

- • Documentation (0-20)

- • Q&A Performance (0-10)

- • Total Score (auto-calculated, 0-100)

- • Comments textarea

- • Recommendations textarea

- • Submit Scores button

API Calls:

- • GET /api/defenses/:id - Defense details

- • POST /api/defenses/:id/scores - Submit scores



## 3.7 SHARED COMPONENTS

Navbar Component:

- • Logo and app name

- • Navigation links (role-based)

- • Notifications bell with badge

- • User profile dropdown

- • Logout button

Sidebar Component:

- • Collapsible/expandable

- • Menu items with icons

- • Active route highlighting

- • Role-based menu items

Modal Component:

- • Reusable dialog box

- • Header, body, footer sections

- • Close button and overlay click

Toast Notification Component:

- • Success (green)

- • Error (red)

- • Warning (yellow)

- • Info (blue)

- • Auto-dismiss after 5 seconds

Loading Spinner Component:

- • Fullscreen overlay

- • Inline spinner

Pagination Component:

- • Page numbers

- • Previous/Next buttons

- • Items per page selector



## 3.8 STATE MANAGEMENT (Redux)

Redux Slices:

authSlice:

- • user: object - current user data

- • accessToken: string - JWT token

- • isAuthenticated: boolean

- • isLoading: boolean

studentSlice:

- • currentStudent: object

- • progressData: object

- • groupInfo: object

proposalSlice:

- • proposals: array

- • currentProposal: object

- • filters: object

defenseSlice:

- • defenses: array

- • upcomingDefense: object

notificationSlice:

- • notifications: array

- • unreadCount: number



## 3.9 ROUTING STRUCTURE

Public Routes:

- • /login

- • /register

- • /forgot-password

Protected Student Routes:

- • /student/dashboard

- • /student/proposal/submit

- • /student/proposal/status

- • /student/logbook

- • /student/defense

- • /student/documents

- • /student/progress

- • /student/profile

Protected Supervisor Routes:

- • /supervisor/dashboard

- • /supervisor/students

- • /supervisor/student/:id

- • /supervisor/logbook/:studentId

- • /supervisor/evaluate/:proposalId

Protected Coordinator Routes:

- • /coordinator/dashboard

- • /coordinator/proposals

- • /coordinator/defenses

- • /coordinator/allocation

- • /coordinator/grades

Protected Panel Routes:

- • /panel/dashboard

- • /panel/evaluate/:defenseId

--- END OF FRONTEND SPECIFICATION ---



# 4. BACKEND SPECIFICATION (Python Flask)

This section provides COMPLETE backend implementation details. All APIs, business logic, authentication, and integrations are described here for Flask developers.

## 4.1 Backend Technology Stack

- • Python 3.9+ - Programming language

- • Flask 2.3+ - Web framework

- • Flask-JWT-Extended - JWT authentication

- • SQLAlchemy - ORM for database

- • Flask-CORS - Cross-origin support

- • Flask-Mail - Email notifications

- • Werkzeug - File upload handling

- • PyMySQL - MySQL connector

- • Marshmallow - Object serialization

- • APScheduler - Background tasks

- • Requests - External API calls (Turnitin, GitHub)



## 4.2 PROJECT STRUCTURE

fyp_backend/
├── app.py                      # Main Flask application
├── config.py                   # Configuration
├── requirements.txt            # Dependencies
├── .env                        # Environment variables
├── models/
│   ├── __init__.py
│   ├── user.py                # User models
│   ├── proposal.py            # Proposal models
│   ├── defense.py             # Defense models
│   ├── supervision.py         # Supervision models
│   ├── document.py            # Document models
│   └── notification.py        # Notification models
├── routes/
│   ├── __init__.py
│   ├── auth_routes.py         # Authentication endpoints
│   ├── student_routes.py      # Student APIs
│   ├── supervisor_routes.py   # Supervisor APIs
│   ├── coordinator_routes.py  # Coordinator APIs
│   ├── proposal_routes.py     # Proposal APIs
│   ├── defense_routes.py      # Defense APIs
│   ├── document_routes.py     # Document APIs
│   └── logbook_routes.py      # Logbook APIs
├── services/
│   ├── __init__.py
│   ├── auth_service.py        # Auth logic
│   ├── proposal_service.py    # Proposal logic
│   ├── defense_service.py     # Defense logic
│   ├── turnitin_service.py    # Plagiarism checking
│   ├── github_service.py      # GitHub integration
│   └── email_service.py       # Email sending
└── utils/
    ├── __init__.py
    ├── validators.py          # Input validation
    ├── decorators.py          # Custom decorators
    └── file_handler.py        # File operations



## 4.3 AUTHENTICATION APIs

### POST /api/auth/register

Purpose: Register new user account

Request Body:

{
    "email": "string (university email)",
    "password": "string (min 8 chars)",
    "first_name": "string",
    "last_name": "string",
    "role": "student|faculty",
    "registration_number": "string (if student)",
    "employee_id": "string (if faculty)"
}

Business Logic:

1. 1. Validate email format and uniqueness

1. 2. Check password strength (min 8 chars, 1 uppercase, 1 number)

1. 3. Hash password using bcrypt (12 rounds)

1. 4. Create user record in users table

1. 5. Create role-specific record (students or faculty table)

1. 6. Return success message

Response (Success):

{
    "success": true,
    "message": "Registration successful",
    "user_id": 123
}

### POST /api/auth/login

Purpose: Authenticate user

Request Body:

{
    "email": "string",
    "password": "string"
}

Business Logic:

1. 1. Query users table by email

1. 2. Verify password using bcrypt.checkpw()

1. 3. If valid, generate JWT token (24 hour expiry)

1. 4. Update last_login timestamp

1. 5. Return token and user data

Response (Success):

{
    "success": true,
    "access_token": "eyJ0eXAiOiJKV1Q...",
    "user": {
        "user_id": 123,
        "email": "student@bahria.edu.pk",
        "name": "Muhammad Shawkat",
        "role": "student"
    }
}



## 4.4 PHASE-WISE API IMPLEMENTATION

### 4.4.1 PHASE 0: Initiation & Proposal (Processes 1-10)

#### POST /api/students/register-fyp

Process 2: FYP Registration

Request Body:

{
    "student_id": 123
}

Business Logic:

1. 1. Query students table by student_id

1. 2. Check eligibility: is_eligible_fyp = TRUE

1. 3. Check CGPA >= 2.5

1. 4. Check semester >= 7

1. 5. If eligible, update registration_status = "registered"

1. 6. Generate group_id for student

1. 7. Send confirmation email

1. 8. Return success

#### POST /api/proposals

Process 6-7: Proposal Submission

Request Body:

{
    "group_id": 1,
    "title": "string",
    "problem_statement": "string",
    "objectives": "string",
    "methodology": "string",
    "expected_outcomes": "string",
    "status": "draft|submitted"
}

Business Logic:

1. 1. Validate all required fields present

1. 2. Validate title length (10-500 chars)

1. 3. Validate problem_statement length (min 100 chars)

1. 4. Create proposal record in proposals table

1. 5. Set submission_date = current timestamp

1. 6. Set deadline = submission_date + 30 days

1. 7. If status = "submitted", trigger notification to coordinator

1. 8. Return proposal_id

#### POST /api/documents/upload

Process 7: Document Upload

Request (Multipart Form Data):

- • file: PDF file (max 10MB)

- • document_type: proposal|srs|thesis

- • group_id: integer

- • uploaded_by: user_id

Business Logic:

1. 1. Validate file type (must be PDF)

1. 2. Validate file size (max 10MB for proposals)

1. 3. Generate unique filename: {type}_{group}_{timestamp}.pdf

1. 4. Save file to /uploads/documents/{group_id}/

1. 5. Calculate file checksum (MD5)

1. 6. Create document record in documents table

1. 7. If document_type is proposal/thesis, trigger plagiarism check

1. 8. Return document_id

#### POST /api/turnitin/check

Process 8: Plagiarism Checking (Background Task)

Business Logic:

1. 1. Get document from documents table

1. 2. Read PDF file from storage

1. 3. Submit to Turnitin API with document content

1. 4. Receive turnitin_id from API

1. 5. Create plagiarism_reports record with status="processing"

1. 6. Poll Turnitin API every 60 seconds for report

1. 7. When completed, update similarity_score and report_url

1. 8. Update status="completed"

1. 9. Send notification to coordinator if similarity_score > 25%

#### POST /api/proposals/:id/assign-panel

Process 9: Panel Assignment

Request Body:

{
    "proposal_id": 1,
    "evaluator_ids": [5, 12, 18]
}

Business Logic:

1. 1. Validate proposal exists

1. 2. Validate 2-3 evaluators provided

1. 3. For each evaluator_id:

1. - Create proposal_evaluations record

1. - Set status = "pending"

1. 4. Get proposal details and document

1. 5. Send email to each panel member with:

1. - Proposal title and abstract

1. - PDF attachment

1. - Evaluation deadline

1. 6. Update proposal status = "under_review"

1. 7. Return success



### 4.4.2 PHASE 1: Proposal Defense (Processes 11-15)

#### POST /api/proposals/:id/evaluate

Process 13: Submit Evaluation

Request Body:

{
    "evaluator_id": 5,
    "problem_clarity_score": 18,
    "objectives_clarity_score": 14,
    "methodology_soundness_score": 22,
    "innovation_feasibility_score": 17,
    "literature_review_score": 8,
    "presentation_quality_score": 9,
    "comments": "Good proposal overall...",
    "recommendation": "approve"
}

Business Logic:

1. 1. Validate all scores within range (0-max for each criterion)

1. 2. Calculate total_score = sum of all scores

1. 3. Update proposal_evaluations record for this evaluator

1. 4. Set evaluated_at = current timestamp

1. 5. Check if all panel members have evaluated

1. 6. If all evaluated, calculate average score

1. 7. Send notification to coordinator

1. 8. Return success

#### POST /api/defenses

Process 10: Schedule Defense

Request Body:

{
    "group_id": 1,
    "defense_type": "proposal",
    "scheduled_date": "2025-12-15T10:00:00",
    "room_number": "D201",
    "zoom_link": "https://zoom.us/j/123456",
    "duration_minutes": 45,
    "panel_ids": [5, 12, 18],
    "panel_roles": ["chair", "internal_examiner", "internal_examiner"]
}

Business Logic:

1. 1. Validate scheduled_date is future date

1. 2. Check for conflicts:

1. - Group has no other defense at same time

1. - Room is available

1. - Panel members are available

1. 3. If conflicts found, return error with conflict details

1. 4. Create defense record in defenses table

1. 5. For each panel member:

1. - Create defense_panels record

1. - Set panel_role

1. 6. Send email notifications to:

1. - Students (48 hours before)

1. - Panel members

1. 7. Generate ICS calendar file

1. 8. Return defense_id

#### POST /api/proposals/:id/approve

Process 14: Approve Proposal

Business Logic:

1. 1. Check all evaluations completed

1. 2. Check average score >= 60

1. 3. Check plagiarism_score < 25%

1. 4. Update proposal status = "approved"

1. 5. Set approval_date = current timestamp

1. 6. Set approved_by = coordinator user_id

1. 7. Send notification to students

1. 8. Return success



### 4.4.3 PHASE 2: Supervisor Allocation (Processes 16-20)

#### POST /api/supervision/auto-assign

Process 18: Auto-Assignment Algorithm

Request Body:

{
    "semester": "Fall2025"
}

Algorithm Logic:

1. 1. Get all approved proposals (unassigned groups)

1. 2. Get all available faculty (is_available_supervisor = TRUE)

1. 3. For each group:

1. - Extract project domain from proposal

1. - Calculate match score with each faculty:

1. * Compare domain with faculty.expertise_areas (JSON)

1. * Match score = keyword overlap percentage

1. - Sort faculty by match score (descending)

1. - Assign to highest-scoring faculty who hasn't exceeded max_supervision_load

1. 4. Check workload balance:

1. - Ensure no faculty has >2 more groups than any other

1. - Rebalance if needed

1. 5. Return proposed assignments array

Response:

{
    "success": true,
    "assignments": [
        {
            "group_id": 1,
            "supervisor_id": 5,
            "match_score": 85,
            "supervisor_name": "Dr. Ali",
            "current_load": 3
        }
    ]
}

#### POST /api/supervision/assignments

Process 19: Save Assignments

Request Body:

{
    "assignments": [
        {"group_id": 1, "supervisor_id": 5},
        {"group_id": 2, "supervisor_id": 12}
    ]
}

Business Logic:

1. 1. Validate all groups and supervisors exist

1. 2. For each assignment:

1. - Create supervision_assignments record

1. - Set assigned_date = current date

1. - Set assignment_status = "active"

1. - Increment faculty.current_supervision_count

1. 3. Send email to each student group

1. 4. Send email to each supervisor

1. 5. Return success



### 4.4.4 PHASE 4: Development & Supervision (Processes 26-35)

#### POST /api/logbook/entries

Process 30: Create Logbook Entry

Request Body:

{
    "assignment_id": 1,
    "meeting_date": "2025-12-01T14:00:00",
    "duration_minutes": 60,
    "agenda": "Discuss SRS progress",
    "discussion_summary": "Reviewed SRS draft...",
    "action_items": ["Complete database schema", "Fix UI bugs"],
    "student_signature": "base64_encoded_signature"
}

Business Logic:

1. 1. Validate meeting_date is not future

1. 2. Validate duration_minutes (15-180)

1. 3. Validate discussion_summary (min 50 chars)

1. 4. Create logbook_entries record

1. 5. Store action_items as JSON array

1. 6. Store student_signature

1. 7. Set is_verified = FALSE

1. 8. Send notification to supervisor

1. 9. Return entry_id

#### POST /api/logbook/entries/:id/verify

Process 31: Supervisor Verification

Request Body:

{
    "supervisor_feedback": "Good progress, keep it up",
    "supervisor_signature": "base64_encoded_signature"
}

Business Logic:

1. 1. Get logbook entry by entry_id

1. 2. Validate entry exists and not already verified

1. 3. Update supervisor_feedback

1. 4. Update supervisor_signature

1. 5. Set is_verified = TRUE

1. 6. Increment supervision_assignments.total_meetings

1. 7. Update supervision_assignments.last_meeting_date

1. 8. Send notification to student

1. 9. Return success

#### GET /api/students/:id/progress

Process 32: Get Progress Data

Business Logic:

1. 1. Get student and group info

1. 2. Calculate completion percentage:

1. - Count completed milestones

1. - Percentage = (completed / total) * 100

1. 3. Get current phase from milestone_tracking

1. 4. Get total meetings from supervision_assignments

1. 5. Get last meeting date

1. 6. Get documents submitted count

1. 7. Get defenses completed count

1. 8. Return progress object with all metrics

#### GET /api/github/:groupId/commits

Process 33: GitHub Integration

Business Logic:

1. 1. Get group's GitHub repository URL from settings

1. 2. Call GitHub REST API:

1. GET https://api.github.com/repos/{owner}/{repo}/commits

1. 3. Fetch last 90 days of commits

1. 4. Parse response:

1. - Total commits count

1. - Commits per contributor

1. - Commits per day (for graph)

1. 5. Cache results for 1 hour

1. 6. Return formatted data



### 4.4.5 PHASE 5-9: Defense & Grading (Processes 36-60)

#### POST /api/defenses/:id/scores

Process 40, 45, 57: Submit Defense Scores

Request Body:

{
    "defense_id": 1,
    "evaluator_id": 5,
    "presentation_score": 18,
    "technical_content_score": 26,
    "demonstration_score": 18,
    "documentation_score": 17,
    "qa_performance_score": 8,
    "comments": "Excellent presentation...",
    "recommendations": "Improve documentation"
}

Business Logic:

1. 1. Validate all scores within range

1. 2. Calculate total_score = sum of all scores

1. 3. Create defense_scores record

1. 4. Set submitted_at = current timestamp

1. 5. Update defense_panels.evaluation_submitted = TRUE

1. 6. Check if all panel members submitted

1. 7. If all submitted:

1. - Calculate weighted average (external examiner 40%, others 20% each)

1. - Update defenses.overall_score

1. - Determine result (pass/fail/conditional)

1. - Update defenses.status = "completed"

1. 8. Send notification to coordinator

1. 9. Return success

#### GET /api/coordinator/grades

Process 58: Grade Compilation

Business Logic:

1. 1. Get all students with completed FYPs

1. 2. For each student:

1. - Get proposal defense score (weight 10%)

1. - Get SRS score (weight 10%)

1. - Get supervisor evaluation (weight 20%)

1. - Get initial defense score (weight 10%)

1. - Get midterm defense score (weight 15%)

1. - Get final defense score (weight 25%)

1. - Get final thesis score (weight 10%)

1. 3. Calculate weighted total:

1. Total = (PropD×0.1 + SRS×0.1 + Super×0.2 + InitD×0.1 + MidD×0.15 + FinalD×0.25 + Thesis×0.1)

1. 4. Assign letter grade based on scale:

1. A (85-100), B+ (80-84), B (75-79), C+ (70-74), C (65-69), F (<65)

1. 5. Return array of grade objects

#### POST /api/grades/finalize

Process 59: Finalize Grades

Business Logic:

1. 1. Validate all grades calculated

1. 2. Lock all grade records (set is_finalized = TRUE)

1. 3. Generate PDF certificates for all students

1. 4. Send completion emails to students

1. 5. Archive FYP records

1. 6. Return success



## 4.5 AUTHENTICATION & AUTHORIZATION

### JWT Token Generation

from flask_jwt_extended import create_access_token

def generate_token(user_id, role):
    token = create_access_token(
        identity=user_id,
        additional_claims={"role": role},
        expires_delta=timedelta(hours=24)
    )
    return token

### Token Validation Decorator

from flask_jwt_extended import jwt_required, get_jwt
from functools import wraps

def require_role(allowed_roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            user_role = claims.get('role')
            if user_role not in allowed_roles:
                return {"error": "Access denied"}, 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator

# Usage:
@app.route('/api/coordinator/dashboard')
@require_role(['coordinator', 'admin'])
def coordinator_dashboard():
    # Only coordinators can access
    pass



## 4.6 FILE UPLOAD HANDLING

### Upload Logic

from werkzeug.utils import secure_filename
import os
import hashlib

def handle_file_upload(file, document_type, group_id):
    # Validate file type
    allowed_types = ['pdf']
    if not file.filename.lower().endswith('.pdf'):
        raise ValueError("Only PDF files allowed")
    
    # Validate file size (10MB for proposals, 50MB for thesis)
    max_size = 10 * 1024 * 1024  # 10MB
    if document_type == 'thesis_final':
        max_size = 50 * 1024 * 1024  # 50MB
    
    file.seek(0, 2)  # Seek to end
    file_size = file.tell()
    file.seek(0)  # Reset
    
    if file_size > max_size:
        raise ValueError("File too large")
    
    # Generate unique filename
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f"{document_type}_{group_id}_{timestamp}.pdf"
    
    # Create directory if not exists
    upload_dir = f"/uploads/documents/{group_id}"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save file
    file_path = os.path.join(upload_dir, filename)
    file.save(file_path)
    
    # Calculate checksum
    file.seek(0)
    md5 = hashlib.md5(file.read()).hexdigest()
    
    return {
        "filename": filename,
        "file_path": file_path,
        "file_size": file_size,
        "checksum": md5
    }



## 4.7 EMAIL NOTIFICATIONS

from flask_mail import Mail, Message

mail = Mail(app)

def send_notification_email(to, subject, body):
    msg = Message(
        subject=subject,
        sender="noreply@fyp.bahria.edu.pk",
        recipients=[to]
    )
    msg.body = body
    mail.send(msg)

# Example: Send proposal submitted notification
def notify_proposal_submitted(group_id, proposal_title):
    coordinator = get_coordinator_email()
    subject = f"New Proposal Submitted - Group {group_id}"
    body = f"""
    A new FYP proposal has been submitted:
    
    Group ID: {group_id}
    Title: {proposal_title}
    
    Please review and assign evaluation panel.
    """
    send_notification_email(coordinator, subject, body)



## 4.8 API RESPONSE FORMAT

Success Response:

{
    "success": true,
    "data": {
        // Response payload
    },
    "message": "Operation completed successfully"
}

Error Response:

{
    "success": false,
    "error": {
        "code": "ERROR_CODE",
        "message": "Error description",
        "details": {}
    }
}

--- END OF BACKEND SPECIFICATION ---



# 5. DATABASE SPECIFICATION (MySQL)

This section provides COMPLETE database design. All tables, columns, data types, constraints, and relationships are described here for MySQL database administrators.

## 5.1 Database Overview

The database consists of 25 core tables organized into 6 functional groups:

- • User Management (4 tables): users, students, faculty, coordinators

- • Proposal Management (5 tables): proposals, proposal_evaluations, proposal_comments, proposal_revisions, proposal_panels

- • Defense Management (6 tables): defenses, defense_panels, defense_scores, defense_schedules, defense_evaluations, defense_attendance

- • Supervision & Progress (4 tables): supervision_assignments, logbook_entries, progress_reports, milestone_tracking

- • Document Management (3 tables): documents, document_versions, plagiarism_reports

- • System Management (3 tables): notifications, email_logs, audit_logs

## 5.2 Design Principles

- • Normalized to Third Normal Form (3NF)

- • Foreign key constraints for referential integrity

- • Indexed columns for frequently queried fields

- • ENUM types for status fields

- • Timestamps (created_at, updated_at) on all tables

- • Soft deletes with is_deleted flag



## 5.3 USER MANAGEMENT TABLES

### 5.3.1 users Table

Purpose: Core user authentication and profile information

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    role ENUM('student', 'faculty', 'coordinator', 'hod', 'admin') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • user_id: Primary key, auto-increment

- • email: University email, unique identifier for login

- • password_hash: Bcrypt hashed password (never store plain text)

- • role: User type for access control (student/faculty/coordinator/hod/admin)

- • is_active: Account activation status (can be deactivated by admin)

- • is_deleted: Soft delete flag (preserves data integrity)



### 5.3.2 students Table

Purpose: Student-specific information and FYP eligibility

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    program VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    cgpa DECIMAL(3,2),
    is_eligible_fyp BOOLEAN DEFAULT FALSE,
    eligibility_checked_at TIMESTAMP NULL,
    registration_status ENUM('pending', 'registered', 'deferred') NOT NULL DEFAULT 'pending',
    group_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    INDEX idx_registration_number (registration_number),
    INDEX idx_group_id (group_id),
    INDEX idx_eligible (is_eligible_fyp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • registration_number: Unique student ID (e.g., 01-131192-036)

- • semester: Current semester (typically 7 or 8 for FYP)

- • cgpa: Cumulative GPA (used for eligibility check)

- • is_eligible_fyp: TRUE if CGPA ≥ 2.5 and prerequisites met

- • group_id: FYP group assignment (2-3 students share same group_id)

- • registration_status: pending → registered → deferred



### 5.3.3 faculty Table

Purpose: Faculty member information and supervision capacity

CREATE TABLE faculty (
    faculty_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    designation VARCHAR(100),
    department VARCHAR(100) NOT NULL,
    office_location VARCHAR(100),
    expertise_areas JSON,
    max_supervision_load INT DEFAULT 5,
    current_supervision_count INT DEFAULT 0,
    is_available_supervisor BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    INDEX idx_available (is_available_supervisor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • employee_id: Faculty employee number

- • expertise_areas: JSON array e.g. ["AI", "Machine Learning", "Web Development"]

- • max_supervision_load: Maximum FYP groups (default 5)

- • current_supervision_count: Active supervisions (auto-updated)

- • is_available_supervisor: Available for new assignments

### 5.3.4 coordinators Table

CREATE TABLE coordinators (
    coordinator_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    appointment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



## 5.4 PROPOSAL MANAGEMENT TABLES

### 5.4.1 proposals Table

Purpose: FYP proposal submissions and status tracking

CREATE TABLE proposals (
    proposal_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    title VARCHAR(500) NOT NULL,
    problem_statement TEXT NOT NULL,
    objectives TEXT NOT NULL,
    methodology TEXT NOT NULL,
    expected_outcomes TEXT,
    document_id INT,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deadline TIMESTAMP NOT NULL,
    status ENUM('draft', 'submitted', 'under_review', 'approved', 
                'rejected', 'revision_required') NOT NULL DEFAULT 'draft',
    plagiarism_score DECIMAL(5,2),
    approval_date TIMESTAMP NULL,
    approved_by INT,
    revision_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (approved_by) REFERENCES users(user_id),
    INDEX idx_group_id (group_id),
    INDEX idx_status (status),
    INDEX idx_submission_date (submission_date),
    CONSTRAINT chk_revision_count CHECK (revision_count <= 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • group_id: Links to student group (multiple students share one proposal)

- • status: Workflow state (draft → submitted → under_review → approved/rejected)

- • plagiarism_score: Similarity percentage from Turnitin (0-100)

- • revision_count: Maximum 2 revisions allowed (enforced by CHECK constraint)



### 5.4.2 proposal_evaluations Table

Purpose: Panel member evaluation scores and feedback

CREATE TABLE proposal_evaluations (
    evaluation_id INT AUTO_INCREMENT PRIMARY KEY,
    proposal_id INT NOT NULL,
    evaluator_id INT NOT NULL,
    problem_clarity_score DECIMAL(5,2),
    objectives_clarity_score DECIMAL(5,2),
    methodology_soundness_score DECIMAL(5,2),
    innovation_feasibility_score DECIMAL(5,2),
    literature_review_score DECIMAL(5,2),
    presentation_quality_score DECIMAL(5,2),
    total_score DECIMAL(5,2),
    comments TEXT,
    recommendation ENUM('approve', 'reject', 'revision_required') NOT NULL,
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES faculty(faculty_id),
    INDEX idx_proposal_id (proposal_id),
    INDEX idx_evaluator_id (evaluator_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Rubric Breakdown:

- • Problem Clarity: 0-20 points

- • Objectives Clarity: 0-15 points

- • Methodology Soundness: 0-25 points

- • Innovation/Feasibility: 0-20 points

- • Literature Review: 0-10 points

- • Presentation Quality: 0-10 points

- • Total: 100 points

### 5.4.3 proposal_comments Table

CREATE TABLE proposal_comments (
    comment_id INT AUTO_INCREMENT PRIMARY KEY,
    proposal_id INT NOT NULL,
    user_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_proposal_id (proposal_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



## 5.5 DEFENSE MANAGEMENT TABLES

### 5.5.1 defenses Table

Purpose: Defense session scheduling and results

CREATE TABLE defenses (
    defense_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    defense_type ENUM('proposal', 'initial', 'midterm', 'final') NOT NULL,
    scheduled_date TIMESTAMP NOT NULL,
    room_number VARCHAR(50),
    zoom_link VARCHAR(500),
    duration_minutes INT DEFAULT 45,
    status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') NOT NULL DEFAULT 'scheduled',
    attendance_status ENUM('present', 'absent', 'late'),
    overall_score DECIMAL(5,2),
    feedback_summary TEXT,
    result ENUM('pass', 'fail', 'conditional_pass'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_group_id (group_id),
    INDEX idx_defense_type (defense_type),
    INDEX idx_scheduled_date (scheduled_date),
    INDEX idx_status (status),
    CONSTRAINT chk_scheduled_future CHECK (scheduled_date > created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Defense Types:

- • proposal: Proposal defense (Phase 1)

- • initial: Initial defense (Phase 5)

- • midterm: Midterm defense (Phase 6)

- • final: Final defense (Phase 9)

Results:

- • pass: Score ≥ 60

- • conditional_pass: Score 50-59

- • fail: Score < 50



### 5.5.2 defense_panels Table

Purpose: Panel member assignments for defenses

CREATE TABLE defense_panels (
    panel_assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    defense_id INT NOT NULL,
    faculty_id INT NOT NULL,
    panel_role ENUM('chair', 'internal_examiner', 'external_examiner', 
                    'supervisor', 'observer') NOT NULL,
    is_confirmed BOOLEAN DEFAULT FALSE,
    evaluation_submitted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE,
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
    INDEX idx_defense_id (defense_id),
    INDEX idx_faculty_id (faculty_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Panel Roles:

- • chair: Panel chairperson

- • internal_examiner: Internal faculty evaluator

- • external_examiner: External faculty (40% weight in final defense)

- • supervisor: Student supervisor (observer role)

- • observer: Other faculty observing

### 5.5.3 defense_scores Table

CREATE TABLE defense_scores (
    score_id INT AUTO_INCREMENT PRIMARY KEY,
    defense_id INT NOT NULL,
    evaluator_id INT NOT NULL,
    presentation_score DECIMAL(5,2),
    technical_content_score DECIMAL(5,2),
    demonstration_score DECIMAL(5,2),
    documentation_score DECIMAL(5,2),
    qa_performance_score DECIMAL(5,2),
    total_score DECIMAL(5,2),
    comments TEXT,
    recommendations TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES faculty(faculty_id),
    INDEX idx_defense_id (defense_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Defense Rubric:

- • Presentation: 0-20 points

- • Technical Content: 0-30 points

- • Demonstration: 0-20 points

- • Documentation: 0-20 points

- • Q&A Performance: 0-10 points

- • Total: 100 points



## 5.6 SUPERVISION & PROGRESS TABLES

### 5.6.1 supervision_assignments Table

Purpose: Supervisor-student group pairings

CREATE TABLE supervision_assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    supervisor_id INT NOT NULL,
    assigned_date DATE NOT NULL,
    assignment_status ENUM('active', 'completed', 'terminated') NOT NULL DEFAULT 'active',
    total_meetings INT DEFAULT 0,
    last_meeting_date DATE,
    supervisor_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supervisor_id) REFERENCES faculty(faculty_id),
    INDEX idx_group_id (group_id),
    INDEX idx_supervisor_id (supervisor_id),
    INDEX idx_status (assignment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • total_meetings: Auto-incremented when logbook verified

- • last_meeting_date: Updated on each verified logbook entry

- • assignment_status: active → completed (FYP done) or terminated (reassignment)

### 5.6.2 logbook_entries Table

CREATE TABLE logbook_entries (
    entry_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    meeting_date TIMESTAMP NOT NULL,
    duration_minutes INT,
    agenda TEXT,
    discussion_summary TEXT NOT NULL,
    action_items JSON,
    supervisor_feedback TEXT,
    student_signature VARCHAR(255),
    supervisor_signature VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES supervision_assignments(assignment_id) ON DELETE CASCADE,
    INDEX idx_assignment_id (assignment_id),
    INDEX idx_meeting_date (meeting_date),
    INDEX idx_verified (is_verified)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • action_items: JSON array e.g. ["Complete database schema", "Fix UI bugs"]

- • student_signature: Base64 encoded signature image

- • is_verified: FALSE until supervisor verifies

### 5.6.3 progress_reports Table

CREATE TABLE progress_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    report_date DATE NOT NULL,
    completion_percentage DECIMAL(5,2),
    current_phase VARCHAR(50),
    achievements TEXT,
    challenges TEXT,
    next_steps TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_group_id (group_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

### 5.6.4 milestone_tracking Table

CREATE TABLE milestone_tracking (
    milestone_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    milestone_name VARCHAR(255) NOT NULL,
    milestone_type VARCHAR(50),
    target_date DATE,
    completion_date DATE,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_group_id (group_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



## 5.7 DOCUMENT MANAGEMENT TABLES

### 5.7.1 documents Table

CREATE TABLE documents (
    document_id INT AUTO_INCREMENT PRIMARY KEY,
    uploaded_by INT NOT NULL,
    group_id INT,
    document_type ENUM('proposal', 'srs', 'thesis_draft', 'thesis_final', 
                       'logbook', 'presentation', 'other') NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size_bytes BIGINT,
    mime_type VARCHAR(100),
    version_number INT DEFAULT 1,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_final_version BOOLEAN DEFAULT FALSE,
    checksum VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(user_id),
    INDEX idx_group_id (group_id),
    INDEX idx_document_type (document_type),
    INDEX idx_upload_date (upload_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Key Fields:

- • file_path: Full server path e.g. /uploads/documents/1/proposal_1_20251201.pdf

- • version_number: Auto-incremented for each new upload of same type

- • checksum: MD5 hash for file integrity verification

### 5.7.2 document_versions Table

CREATE TABLE document_versions (
    version_id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT NOT NULL,
    version_number INT NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    version_notes TEXT,
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
    INDEX idx_document_id (document_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

### 5.7.3 plagiarism_reports Table

CREATE TABLE plagiarism_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT NOT NULL UNIQUE,
    turnitin_id VARCHAR(255),
    similarity_score DECIMAL(5,2),
    internet_sources_score DECIMAL(5,2),
    publications_score DECIMAL(5,2),
    student_papers_score DECIMAL(5,2),
    report_url VARCHAR(500),
    check_status ENUM('pending', 'processing', 'completed', 'failed') NOT NULL DEFAULT 'pending',
    checked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
    INDEX idx_document_id (document_id),
    INDEX idx_status (check_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

Score Breakdown:

- • similarity_score: Overall similarity percentage (0-100)

- • internet_sources_score: Match with web sources

- • publications_score: Match with published papers

- • student_papers_score: Match with other student submissions



## 5.8 SYSTEM MANAGEMENT TABLES

### 5.8.1 notifications Table

CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    notification_type ENUM('info', 'success', 'warning', 'error') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    link_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

### 5.8.2 email_logs Table

CREATE TABLE email_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('sent', 'failed', 'pending') NOT NULL,
    error_message TEXT,
    INDEX idx_recipient (recipient_email),
    INDEX idx_sent_at (sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

### 5.8.3 audit_logs Table

CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    table_name VARCHAR(100),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



## 5.9 DATABASE RELATIONSHIPS

Key Relationships:

- • users (1) → (1) students/faculty/coordinators [One user has one specific role]

- • students (M) → (1) group_id [Multiple students per group]

- • proposals (1) ← group_id ← (M) students [One group has one proposal]

- • proposals (1) → (M) proposal_evaluations [Multiple evaluators per proposal]

- • faculty (1) → (M) supervision_assignments [One supervisor has multiple groups]

- • supervision_assignments (1) → (M) logbook_entries [One assignment has multiple entries]

- • defenses (1) → (M) defense_panels [One defense has multiple panel members]

- • defenses (1) → (M) defense_scores [One defense has multiple scores]

- • documents (1) → (1) plagiarism_reports [One document has one report]

- • documents (1) → (M) document_versions [One document has multiple versions]

## 5.10 FOREIGN KEY CONSTRAINTS

Cascade Rules:

- • ON DELETE CASCADE: Child records deleted when parent deleted

- - proposals → proposal_evaluations, proposal_comments

- - defenses → defense_panels, defense_scores

- - documents → document_versions, plagiarism_reports

- ON DELETE RESTRICT: Cannot delete parent if children exist

- - users → students/faculty (preserve user data)

- - faculty → supervision_assignments (preserve history)

## 5.11 INDEXES FOR PERFORMANCE

Indexed Columns:

- • All primary keys (auto-indexed)

- • Foreign keys (for join performance)

- • email (for login queries)

- • registration_number (for student lookup)

- • group_id (frequently queried)

- • status fields (for filtering)

- • date/timestamp fields (for range queries)

--- END OF DATABASE SPECIFICATION ---



# 6. NON-FUNCTIONAL REQUIREMENTS

## 6.1 Performance Requirements

- • Dashboard loads in < 2 seconds

- • API responses in < 3 seconds for 95% of requests

- • File upload (10MB) completes in < 30 seconds

- • System supports 150 concurrent users

- • Database queries execute in < 1 second

## 6.2 Security Requirements

- • Password hashing using Bcrypt (12 salt rounds)

- • JWT tokens with 24-hour expiration

- • HTTPS enforcement for all communications

- • Role-based access control (RBAC)

- • SQL injection prevention via parameterized queries

- • File upload validation (type, size)

- • XSS protection enabled

- • CORS configured for specific domains only

## 6.3 Reliability Requirements

- • System uptime: 99% (allowing 7.2 hours downtime/month)

- • Automatic database backups daily at 2 AM

- • Backup retention: 30 days

- • Automatic retry for failed API requests (max 3 attempts)

- • Error logging and monitoring

## 6.4 Usability Requirements

- • Responsive design (desktop, tablet, mobile)

- • New users complete core tasks in < 10 minutes

- • Maximum 3 clicks to reach any feature

- • Consistent UI across all pages

- • WCAG 2.1 Level AA compliance

- • Error messages are clear and actionable

## 6.5 Maintainability Requirements

- • Modular code structure (separation of concerns)

- • Code comments and documentation

- • Version control using Git

- • Automated testing coverage > 70%



# 7. TECHNOLOGY STACK SUMMARY

## 7.1 Frontend (React.js)

- • React.js 18+

- • React Router v6

- • Redux Toolkit

- • Material-UI

- • Axios

- • Chart.js

- • React Hook Form

## 7.2 Backend (Python Flask)

- • Python 3.9+

- • Flask 2.3+

- • Flask-JWT-Extended

- • SQLAlchemy

- • Flask-CORS

- • Flask-Mail

- • PyMySQL

## 7.3 Database (MySQL)

- • MySQL 8.0+

- • MySQL Workbench (for design and management)

## 7.4 External Services

- • Turnitin API - Plagiarism checking

- • GitHub API - Code commit tracking

- • SMTP Server - Email notifications

## 7.5 Development Tools

- • VS Code - Code editor

- • Postman - API testing

- • Git - Version control

- • npm/yarn - Package management

- • pip - Python package management



# 8. PROJECT TIMELINE

## Week 1-2: Foundation

Frontend:

- • Setup React project

- • Configure Redux

- • Create authentication pages (Login, Register)

- • Build reusable components (Navbar, Sidebar)

Backend:

- • Setup Flask project structure

- • Implement authentication APIs

- • Setup JWT authentication

Database:

- • Create all 25 tables

- • Define relationships and constraints

- • Seed initial data (roles, users)

## Week 3-4: Phase 0-2 Implementation

Frontend:

- • Student pages: Dashboard, Proposal Submission

- • Coordinator pages: Proposal Management

Backend:

- • Proposal APIs (create, submit, evaluate)

- • Turnitin integration

- • Supervisor allocation algorithm

## Week 5-6: Phase 3-4 Implementation

Frontend:

- • Document management pages

- • Logbook pages

- • Progress tracking pages

Backend:

- • Document upload/download APIs

- • Logbook APIs

- • GitHub integration

## Week 7-8: Phase 5-9 & Polish

Frontend:

- • Defense pages

- • Supervisor portal pages

- • Grade management pages

- • UI polish and testing

Backend:

- • Defense scheduling APIs

- • Evaluation and scoring APIs

- • Grade calculation logic

- • Email notification system

Testing & Deployment:

- • Integration testing

- • User acceptance testing

- • Deployment setup



# 9. APPENDIX

## 9.1 Process Coverage Summary

Phase 0: Initiation & Proposal (Processes 1-10)

Student registration, group formation, proposal submission, plagiarism check, panel assignment

Phase 1: Proposal Defense (Processes 11-15)

Evaluation, defense scheduling, scoring, approval workflow

Phase 2: Supervisor Allocation (Processes 16-20)

Auto-assignment algorithm, expertise matching, workload balancing

Phase 3: SRS Development (Processes 21-25)

SRS document submission, version control, approval

Phase 4: Development & Supervision (Processes 26-35)

Logbook entries, progress tracking, GitHub integration, meeting management

Phase 5: Initial Defense (Processes 36-40)

Defense scheduling, panel evaluation, score compilation

Phase 6: Midterm Defense (Processes 41-45)

Similar to initial defense with midterm evaluation

Phase 7: Final Development (Processes 46-50)

Testing, thesis completion, plagiarism checking

Phase 8: Final Defense Prep (Processes 51-55)

External examiner management, final scheduling

Phase 9: Final Defense & Grading (Processes 56-60)

Final evaluation, grade calculation, result generation



## 9.2 Grade Calculation Formula

Final Grade = (Proposal Defense × 10%) + (SRS × 10%) + (Supervisor × 20%) + (Initial Defense × 10%) + (Midterm Defense × 15%) + (Final Defense × 25%) + (Thesis × 10%)

Grade Scale:

- • A: 85-100

- • B+: 80-84

- • B: 75-79

- • C+: 70-74

- • C: 65-69

- • F: Below 65

## 9.3 Glossary

- API: Application Programming Interface

- CRUD: Create, Read, Update, Delete operations

- FYP: Final Year Project

- JWT: JSON Web Token

- ORM: Object-Relational Mapping

- RBAC: Role-Based Access Control

- REST: Representational State Transfer

- SPA: Single Page Application

- SRS: Software Requirements Specification

- WCAG: Web Content Accessibility Guidelines

## 9.4 Document Revision History

Version 1.0 - December 3, 2025 - Initial release - Muhammad Shawkat & Muhammad Hamza

--- END OF DOCUMENT ---

Total Pages: Complete SRS with Separated Sections