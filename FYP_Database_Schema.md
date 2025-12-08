# FYP Management System - Database Schema Documentation

## Overview
This document provides a comprehensive overview of the database schema for the Final Year Project (FYP) Management System. The database consists of 18 tables that manage all aspects of FYP workflow from student registration to final grading and archival.

---

## Table of Contents
1. [Users & Authentication](#1-users)
2. [Students](#2-students)
3. [Faculty](#3-faculty)
4. [Coordinators](#4-coordinators)
5. [Student Groups](#5-student_groups) **NEW**
6. [Partner Requests](#6-partner_requests) **NEW**
7. [Proposals](#7-proposals)
8. [Proposal Comments](#8-proposal_comments)
9. [Proposal Defenses](#9-proposal_defenses)
10. [Proposal Evaluations](#10-proposal_evaluations)
11. [Defense Panels](#11-defense_panels)
12. [Defense Evaluations](#12-defense_evaluations)
13. [Supervisions](#13-supervisions)
14. [Meetings](#14-meetings)
15. [Documents](#15-documents)
16. [Document Versions](#16-document_versions)
17. [Plagiarism Reports](#17-plagiarism_reports)
18. [Milestones](#18-milestones)
19. [Progress Reports](#19-progress_reports)
20. [Final Grades](#20-final_grades)

---

## Database Tables

### 1. users
**Purpose:** Core authentication and user management table for all system users.

| Column Name | Description |
|------------|-------------|
| `user_id` | Unique identifier for each user (Primary Key) |
| `email` | User's email address (unique) |
| `password_hash` | Encrypted password |
| `first_name` | User's first name |
| `last_name` | User's last name |
| `role` | User role (Student, Faculty, Coordinator, Admin) |
| `is_active` | Account active status |
| `last_login` | Timestamp of last login |
| `created_at` | Account creation timestamp |
| `updated_at` | Last account update timestamp |

---

### 2. students
**Purpose:** Stores student-specific information and FYP eligibility data.

| Column Name | Description |
|------------|-------------|
| `student_id` | Unique identifier for each student (Primary Key) |
| `user_id` | Reference to users table (Foreign Key) |
| `registration_number` | University registration number |
| `program` | Academic program (e.g., BSE, BCS) |
| `semester` | Current semester |
| `cgpa` | Cumulative GPA |
| `is_eligible_fyp` | FYP eligibility status |
| `registration_status` | FYP registration status |
| `group_id` | Assigned project group ID |
| `github_username` | Student's GitHub username for project tracking |

---

### 3. faculty
**Purpose:** Manages faculty members who serve as supervisors and evaluators.

| Column Name | Description |
|------------|-------------|
| `faculty_id` | Unique identifier for each faculty member (Primary Key) |
| `user_id` | Reference to users table (Foreign Key) |
| `employee_id` | University employee ID |
| `designation` | Academic designation (Professor, Associate Prof, etc.) |
| `department` | Department affiliation |
| `expertise_areas` | Research and teaching expertise areas |
| `is_available_supervisor` | Availability for supervision |
| `max_supervision_load` | Maximum number of projects faculty can supervise |
| `current_supervision_count` | Current number of supervised projects |

---

### 4. coordinators
**Purpose:** Stores FYP coordinator information and responsibilities.

| Column Name | Description |
|------------|-------------|
| `coordinator_id` | Unique identifier for each coordinator (Primary Key) |
| `user_id` | Reference to users table (Foreign Key) |
| `employee_id` | University employee ID |
| `department` | Department managing |
| `assigned_semester` | Semester responsible for |

---

### 5. student_groups
**Purpose:** Stores formal group information for FYP projects (NEW - Partner Matching System).

| Column Name | Description |
|------------|-------------|
| `group_id` | Unique identifier for each group (Primary Key) |
| `group_name` | Optional group name (e.g., "Team Alpha") |
| `created_by` | User ID of student who initiated the group (Foreign Key) |
| `created_at` | Group creation timestamp |
| `is_active` | Group active status |
| `max_members` | Maximum members allowed (default: 2) |
| `current_member_count` | Current number of members in group |
| `supervisor_id` | Assigned supervisor faculty ID (Foreign Key to faculty) |
| `supervisor_name` | Supervisor's full name (denormalized for quick access) |
| `supervisor_assigned_at` | Timestamp when supervisor was assigned |
| `has_supervisor` | Flag indicating if supervisor selected (1 = yes, 0 = no) |

**Business Rules:**
- Minimum 2 students required per group
- Students cannot access dashboard without a group
- Group formation happens through partner request system
- After group formation, students MUST select a supervisor
- Dashboard access blocked until: group formed (group_id exists) AND supervisor selected (has_supervisor = 1)
- Supervisor selection is required before proposal submission

---

### 6. partner_requests
**Purpose:** Manages partner matching requests between students (NEW - Partner Matching System).

| Column Name | Description |
|------------|-------------|
| `request_id` | Unique identifier for each request (Primary Key) |
| `sender_id` | Student sending the request (Foreign Key to students) |
| `receiver_id` | Student receiving the request (Foreign Key to students) |
| `status` | Request status (pending, accepted, rejected, cancelled) |
| `message` | Optional message from sender |
| `sent_at` | Request sent timestamp |
| `responded_at` | Response timestamp |

**Business Rules:**
- Students can only send requests to same semester AND same program
- Once accepted, both students assigned to same group_id
- All other pending requests auto-cancelled after acceptance
- Prevents duplicate requests and self-requests

---

### 6.5. supervisor_requests
**Purpose:** Manages supervisor selection requests from student groups (NEW - Supervisor Request System).

| Column Name | Description |
|------------|-------------|
| `request_id` | Unique identifier for each request (Primary Key) |
| `group_id` | Student group sending the request (Foreign Key to student_groups) |
| `supervisor_id` | Supervisor receiving the request (Foreign Key to faculty) |
| `status` | Request status (pending, accepted, rejected) |
| `message` | Optional message from students |
| `requested_at` | Request sent timestamp |
| `responded_at` | Response timestamp |

**Business Rules:**
- Groups can only send one pending request at a time
- Supervisor must accept the request
- Once accepted, group's `has_supervisor` flag set to 1
- Dashboard access blocked until supervisor accepts
- Supervisor can reject if at capacity or not interested

---

### 7. proposals
**Purpose:** Manages FYP project proposals submitted by student groups.

| Column Name | Description |
|------------|-------------|
| `proposal_id` | Unique identifier for each proposal (Primary Key) |
| `group_id` | Student group submitting the proposal |
| `title` | Project title |
| `problem_statement` | Detailed problem description |
| `objectives` | Project objectives |
| `methodology` | Proposed methodology and approach |
| `expected_outcomes` | Expected project outcomes |
| `domain` | Project domain (AI, Web, Mobile, etc.) |
| `status` | Proposal status (Submitted, Approved, Rejected, Revision) |
| `submission_date` | Proposal submission date |
| `approval_date` | Date proposal was approved |
| `approved_by` | Faculty/Coordinator who approved |
| `rejection_reason` | Reason for rejection if applicable |
| `revision_count` | Number of revisions submitted |
| `deadline` | Submission deadline |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

---

### 8. proposal_comments
**Purpose:** Stores feedback and comments on proposals from faculty and coordinators.

| Column Name | Description |
|------------|-------------|
| `comment_id` | Unique identifier for each comment (Primary Key) |
| `proposal_id` | Reference to proposals table (Foreign Key) |
| `user_id` | User who made the comment (Foreign Key) |
| `comment_text` | Comment content |
| `created_at` | Comment timestamp |

---

### 9. proposal_defenses
**Purpose:** Manages all defense sessions (proposal, initial, midterm, final).

| Column Name | Description |
|------------|-------------|
| `defense_id` | Unique identifier for each defense (Primary Key) |
| `proposal_id` | Reference to proposals table (Foreign Key) |
| `defense_type` | Type (Proposal, Initial, Midterm, Final) |
| `defense_date` | Defense date |
| `defense_time` | Defense time |
| `location` | Physical location or Zoom link |
| `duration_minutes` | Defense duration in minutes |
| `status` | Defense status (Scheduled, Completed, Cancelled) |
| `result` | Defense result (Pass, Fail, Conditional Pass) |
| `average_score` | Average score from all evaluators |
| `weight_percentage` | Weightage in final grade |
| `scheduled_by` | Coordinator who scheduled the defense |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

---

### 10. proposal_evaluations
**Purpose:** Stores evaluation scores for proposal defenses from panel members.

| Column Name | Description |
|------------|-------------|
| `evaluation_id` | Unique identifier for each evaluation (Primary Key) |
| `proposal_id` | Reference to proposals table (Foreign Key) |
| `evaluator_id` | Faculty member evaluating (Foreign Key) |
| `problem_clarity_score` | Score for problem clarity |
| `objectives_clarity_score` | Score for objectives clarity |
| `methodology_soundness_score` | Score for methodology soundness |
| `innovation_feasibility_score` | Score for innovation and feasibility |
| `literature_review_score` | Score for literature review |
| `presentation_quality_score` | Score for presentation quality |
| `total_score` | Total evaluation score |
| `comments` | Evaluator's comments |
| `recommendation` | Evaluator's recommendation |
| `evaluated_at` | Evaluation timestamp |

---

### 11. defense_panels
**Purpose:** Manages panel member assignments for defenses.

| Column Name | Description |
|------------|-------------|
| `panel_member_id` | Unique identifier for panel assignment (Primary Key) |
| `defense_id` | Reference to proposal_defenses table (Foreign Key) |
| `faculty_id` | Reference to faculty table (Foreign Key) |
| `role` | Panel role (Chair, Internal Examiner, External Examiner) |
| `invitation_status` | Invitation status (Pending, Accepted, Declined) |
| `invited_at` | Invitation sent timestamp |
| `responded_at` | Response timestamp |

---

### 12. defense_evaluations
**Purpose:** Stores comprehensive evaluation scores for all defense types.

| Column Name | Description |
|------------|-------------|
| `evaluation_id` | Unique identifier for each evaluation (Primary Key) |
| `defense_id` | Reference to proposal_defenses table (Foreign Key) |
| `evaluator_id` | Reference to faculty table (Foreign Key) |
| `presentation_quality` | Score for presentation quality |
| `problem_understanding` | Score for problem understanding |
| `solution_approach` | Score for solution approach |
| `technical_knowledge` | Score for technical knowledge |
| `qa_performance` | Score for Q&A performance |
| `total_score` | Total evaluation score |
| `comments` | Evaluator's detailed comments |
| `recommendation` | Evaluator's recommendation |
| `evaluated_at` | Evaluation timestamp |

---

### 13. supervisions
**Purpose:** Manages supervisor-group assignments throughout the FYP lifecycle.

| Column Name | Description |
|------------|-------------|
| `supervision_id` | Unique identifier for supervision (Primary Key) |
| `group_id` | Student group being supervised |
| `supervisor_id` | Reference to faculty table (Foreign Key) |
| `assigned_date` | Date supervisor was assigned |
| `status` | Supervision status (Active, Completed, Transferred) |

---

### 14. meetings
**Purpose:** Digital logbook for tracking supervisor-student meetings.

| Column Name | Description |
|------------|-------------|
| `meeting_id` | Unique identifier for each meeting (Primary Key) |
| `group_id` | Student group in the meeting |
| `supervisor_id` | Reference to faculty table (Foreign Key) |
| `meeting_date` | Date of meeting |
| `duration_minutes` | Meeting duration in minutes |
| `location` | Meeting location (Office, Lab, Online) |
| `agenda` | Meeting agenda |
| `status` | Meeting status (Scheduled, Completed, Cancelled) |
| `discussion_points` | Key discussion points |
| `action_items` | Action items and tasks assigned |
| `next_meeting_date` | Scheduled next meeting date |
| `created_by` | User who created the meeting record |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

---

### 15. documents
**Purpose:** Central repository for all FYP-related documents.

| Column Name | Description |
|------------|-------------|
| `document_id` | Unique identifier for each document (Primary Key) |
| `uploaded_by` | Reference to users table (Foreign Key) |
| `group_id` | Student group owning the document |
| `document_type` | Document type (Proposal, SRS, Thesis, etc.) |
| `file_name` | Original file name |
| `file_path` | Storage path on server |
| `file_size` | File size in bytes |
| `file_checksum` | MD5/SHA checksum for integrity |
| `version` | Current version number |
| `upload_date` | Upload timestamp |

---

### 16. document_versions
**Purpose:** Maintains complete version history for all documents.

| Column Name | Description |
|------------|-------------|
| `version_id` | Unique identifier for each version (Primary Key) |
| `document_id` | Reference to documents table (Foreign Key) |
| `version_number` | Version number (1, 2, 3, etc.) |
| `file_path` | Storage path for this version |
| `uploaded_at` | Version upload timestamp |
| `changes_description` | Description of changes made |

---

### 17. plagiarism_reports
**Purpose:** Stores Turnitin plagiarism check results for submitted documents.

| Column Name | Description |
|------------|-------------|
| `report_id` | Unique identifier for each report (Primary Key) |
| `document_id` | Reference to documents table (Foreign Key) |
| `turnitin_id` | Turnitin submission ID |
| `similarity_score` | Plagiarism similarity percentage |
| `report_url` | URL to full Turnitin report |
| `status` | Check status (Pending, Completed, Failed) |
| `checked_at` | Check initiation timestamp |
| `completed_at` | Check completion timestamp |

---

### 18. milestones
**Purpose:** Tracks major project milestones and deliverables.

| Column Name | Description |
|------------|-------------|
| `milestone_id` | Unique identifier for each milestone (Primary Key) |
| `group_id` | Student group for this milestone |
| `title` | Milestone title |
| `description` | Detailed description |
| `deadline` | Milestone deadline |
| `status` | Status (Pending, In Progress, Completed) |
| `created_by` | User who created the milestone |
| `created_at` | Creation timestamp |
| `completed_at` | Completion timestamp |
| `approved_by` | Supervisor who approved |
| `approved_at` | Approval timestamp |
| `deliverables` | Expected deliverables |
| `submission_notes` | Student submission notes |
| `supervisor_feedback` | Supervisor feedback on milestone |

---

### 19. progress_reports
**Purpose:** Manages bi-weekly progress reports submitted by student groups.

| Column Name | Description |
|------------|-------------|
| `report_id` | Unique identifier for each report (Primary Key) |
| `group_id` | Student group submitting the report |
| `submitted_by` | Student who submitted (Foreign Key) |
| `submission_date` | Report submission date |
| `report_period_start` | Reporting period start date |
| `report_period_end` | Reporting period end date |
| `work_completed` | Description of completed work |
| `challenges_faced` | Challenges encountered |
| `next_steps` | Planned next steps |
| `hours_spent` | Total hours spent on project |
| `supervisor_feedback` | Supervisor's feedback |
| `supervisor_rating` | Supervisor's rating (1-5) |
| `feedback_date` | Date feedback was provided |
| `reviewed_by` | Supervisor who reviewed (Foreign Key) |

---

### 20. final_grades
**Purpose:** Comprehensive grade calculation and storage for final FYP evaluation.

| Column Name | Description |
|------------|-------------|
| `grade_id` | Unique identifier for each grade record (Primary Key) |
| `student_id` | Reference to students table (Foreign Key) |
| `proposal_defense_score` | Score from proposal defense |
| `srs_score` | Score for SRS document |
| `supervisor_evaluation_score` | Supervisor's overall evaluation |
| `initial_defense_score` | Score from initial defense |
| `midterm_defense_score` | Score from midterm defense |
| `final_defense_score` | Score from final defense |
| `final_thesis_score` | Score for final thesis document |
| `total_score` | Weighted total score |
| `letter_grade` | Final letter grade (A, B+, B, etc.) |
| `is_finalized` | Grade finalization status |
| `finalized_at` | Finalization timestamp |
| `finalized_by` | Coordinator who finalized (Foreign Key) |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

---

## Database Relationships

### Key Relationships:
- **users** is the parent table for **students**, **faculty**, and **coordinators** (one-to-one)
- **students** are organized into groups, with each group having one **proposal**
- **proposals** have multiple **proposal_comments**, **proposal_defenses**, and **proposal_evaluations**
- **faculty** serve as supervisors through **supervisions** and panel members through **defense_panels**
- **supervisions** connect groups with supervisors and spawn **meetings**
- **documents** belong to groups and have multiple **document_versions** and **plagiarism_reports**
- **groups** have multiple **milestones** and **progress_reports** tracking their work
- **final_grades** aggregate scores from multiple defense types and evaluations

---

## Notes

### Naming Conventions:
- All table names are lowercase and plural
- Primary keys follow the pattern `{table_name_singular}_id`
- Foreign keys reference the primary key of the parent table
- Timestamp fields use `_at` suffix (e.g., `created_at`, `updated_at`)
- Boolean fields use `is_` prefix (e.g., `is_active`, `is_finalized`)

### Design Principles:
- Normalized database structure to minimize redundancy
- Audit trail maintained through timestamp fields
- Soft delete capability through `is_active` flags
- Complete version history for documents
- Comprehensive evaluation breakdown for transparent grading

---

**Last Updated:** December 8, 2025  
**Version:** 1.0  
**Database System:** MySQL / PostgreSQL Compatible
