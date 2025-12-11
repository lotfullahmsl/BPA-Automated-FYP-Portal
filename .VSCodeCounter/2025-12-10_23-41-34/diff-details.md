# Diff Details

Date : 2025-12-10 23:41:34

Directory f:\\Bahria University On Campus\\BSE-5A\\BPA\\Fyp Process automation\\frontend

Total : 181 files,  32613 codes, 73 comments, 1881 blanks, all 34567 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [backend/README.md](/backend/README.md) | Markdown | -150 | 0 | -39 | -189 |
| [backend/add\_presentation\_fields.py](/backend/add_presentation_fields.py) | Python | -48 | -2 | -9 | -59 |
| [backend/app.py](/backend/app.py) | Python | -174 | -12 | -29 | -215 |
| [backend/check\_all\_defenses.py](/backend/check_all_defenses.py) | Python | -67 | -2 | -10 | -79 |
| [backend/check\_all\_proposals.py](/backend/check_all_proposals.py) | Python | -18 | -1 | -3 | -22 |
| [backend/check\_coordinators.py](/backend/check_coordinators.py) | Python | -20 | -1 | -4 | -25 |
| [backend/check\_faculty.py](/backend/check_faculty.py) | Python | -23 | 0 | -4 | -27 |
| [backend/check\_groups\_supervision.py](/backend/check_groups_supervision.py) | Python | -52 | -5 | -12 | -69 |
| [backend/check\_logbook\_entries.py](/backend/check_logbook_entries.py) | Python | -30 | 0 | -7 | -37 |
| [backend/check\_panel\_data.py](/backend/check_panel_data.py) | Python | -22 | -1 | -5 | -28 |
| [backend/check\_proposals\_defenses.py](/backend/check_proposals_defenses.py) | Python | -19 | -2 | -4 | -25 |
| [backend/check\_supervisions.py](/backend/check_supervisions.py) | Python | -28 | -2 | -7 | -37 |
| [backend/check\_user\_role.py](/backend/check_user_role.py) | Python | -27 | -2 | -7 | -36 |
| [backend/config.py](/backend/config.py) | Python | -58 | -11 | -19 | -88 |
| [backend/create\_logbook\_table.py](/backend/create_logbook_table.py) | Python | -49 | -2 | -8 | -59 |
| [backend/create\_notifications\_table.py](/backend/create_notifications_table.py) | Python | -11 | -1 | -4 | -16 |
| [backend/create\_supervisor\_evaluations\_table.py](/backend/create_supervisor_evaluations_table.py) | Python | -38 | -2 | -6 | -46 |
| [backend/ensure\_coordinator.py](/backend/ensure_coordinator.py) | Python | -37 | -3 | -6 | -46 |
| [backend/fix\_group2\_supervisor.py](/backend/fix_group2_supervisor.py) | Python | -25 | -2 | -7 | -34 |
| [backend/fix\_supervision\_mismatch.py](/backend/fix_supervision_mismatch.py) | Python | -39 | -2 | -11 | -52 |
| [backend/init\_db.py](/backend/init_db.py) | Python | -259 | -9 | -32 | -300 |
| [backend/models/\_\_init\_\_.py](/backend/models/__init__.py) | Python | 0 | -1 | -1 | -2 |
| [backend/models/defense.py](/backend/models/defense.py) | Python | -138 | -4 | -25 | -167 |
| [backend/models/document.py](/backend/models/document.py) | Python | -107 | -1 | -19 | -127 |
| [backend/models/grade.py](/backend/models/grade.py) | Python | -104 | -6 | -20 | -130 |
| [backend/models/group.py](/backend/models/group.py) | Python | -203 | -6 | -35 | -244 |
| [backend/models/logbook.py](/backend/models/logbook.py) | Python | -53 | -3 | -10 | -66 |
| [backend/models/notification.py](/backend/models/notification.py) | Python | -78 | -2 | -18 | -98 |
| [backend/models/proposal.py](/backend/models/proposal.py) | Python | -144 | -2 | -20 | -166 |
| [backend/models/supervision.py](/backend/models/supervision.py) | Python | -154 | -5 | -29 | -188 |
| [backend/models/supervisor\_evaluation.py](/backend/models/supervisor_evaluation.py) | Python | -66 | -5 | -13 | -84 |
| [backend/models/user.py](/backend/models/user.py) | Python | -150 | -1 | -26 | -177 |
| [backend/requirements.txt](/backend/requirements.txt) | pip requirements | -17 | 0 | -1 | -18 |
| [backend/reset\_and\_setup\_users.py](/backend/reset_and_setup_users.py) | Python | -271 | -13 | -44 | -328 |
| [backend/reset\_srs\_defense.py](/backend/reset_srs_defense.py) | Python | -36 | -4 | -10 | -50 |
| [backend/routes/\_\_init\_\_.py](/backend/routes/__init__.py) | Python | 0 | -1 | -1 | -2 |
| [backend/routes/auth\_routes.py](/backend/routes/auth_routes.py) | Python | -312 | -30 | -88 | -430 |
| [backend/routes/coordinator\_routes.py](/backend/routes/coordinator_routes.py) | Python | -395 | -37 | -105 | -537 |
| [backend/routes/defense\_routes.py](/backend/routes/defense_routes.py) | Python | -1,119 | -119 | -277 | -1,515 |
| [backend/routes/document\_routes.py](/backend/routes/document_routes.py) | Python | -323 | -28 | -99 | -450 |
| [backend/routes/evaluation\_routes.py](/backend/routes/evaluation_routes.py) | Python | -283 | -35 | -68 | -386 |
| [backend/routes/grade\_routes.py](/backend/routes/grade_routes.py) | Python | -504 | -55 | -143 | -702 |
| [backend/routes/logbook\_routes.py](/backend/routes/logbook_routes.py) | Python | -398 | -32 | -117 | -547 |
| [backend/routes/meeting\_routes.py](/backend/routes/meeting_routes.py) | Python | -289 | -22 | -79 | -390 |
| [backend/routes/milestone\_routes.py](/backend/routes/milestone_routes.py) | Python | -232 | -15 | -73 | -320 |
| [backend/routes/notification\_routes.py](/backend/routes/notification_routes.py) | Python | -144 | -17 | -45 | -206 |
| [backend/routes/partner\_routes.py](/backend/routes/partner_routes.py) | Python | -600 | -45 | -162 | -807 |
| [backend/routes/progress\_routes.py](/backend/routes/progress_routes.py) | Python | -226 | -18 | -69 | -313 |
| [backend/routes/proposal\_routes.py](/backend/routes/proposal_routes.py) | Python | -166 | -14 | -46 | -226 |
| [backend/routes/student\_routes.py](/backend/routes/student_routes.py) | Python | -339 | -35 | -86 | -460 |
| [backend/routes/supervisor\_evaluation\_routes.py](/backend/routes/supervisor_evaluation_routes.py) | Python | -202 | -19 | -52 | -273 |
| [backend/routes/supervisor\_routes.py](/backend/routes/supervisor_routes.py) | Python | -665 | -65 | -165 | -895 |
| [backend/services/\_\_init\_\_.py](/backend/services/__init__.py) | Python | 0 | -1 | -1 | -2 |
| [backend/services/auth\_service.py](/backend/services/auth_service.py) | Python | -62 | 0 | -22 | -84 |
| [backend/services/defense\_service.py](/backend/services/defense_service.py) | Python | 0 | -2 | -1 | -3 |
| [backend/services/email\_service.py](/backend/services/email_service.py) | Python | -272 | -1 | -110 | -383 |
| [backend/services/github\_service.py](/backend/services/github_service.py) | Python | 0 | -2 | -1 | -3 |
| [backend/services/proposal\_service.py](/backend/services/proposal_service.py) | Python | -148 | -13 | -34 | -195 |
| [backend/services/turnitin\_service.py](/backend/services/turnitin_service.py) | Python | -104 | -17 | -47 | -168 |
| [backend/setup\_phase2\_users.py](/backend/setup_phase2_users.py) | Python | -100 | -5 | -18 | -123 |
| [backend/test\_coordinator\_dashboard.py](/backend/test_coordinator_dashboard.py) | Python | 0 | 0 | -1 | -1 |
| [backend/test\_logbook.py](/backend/test_logbook.py) | Python | -57 | -3 | -14 | -74 |
| [backend/test\_phase0.py](/backend/test_phase0.py) | Python | -321 | -19 | -79 | -419 |
| [backend/test\_phase1.py](/backend/test_phase1.py) | Python | -340 | -20 | -90 | -450 |
| [backend/test\_phase10\_student\_dashboard.py](/backend/test_phase10_student_dashboard.py) | Python | -76 | -2 | -19 | -97 |
| [backend/test\_phase2.py](/backend/test_phase2.py) | Python | -443 | -26 | -108 | -577 |
| [backend/test\_phase3.py](/backend/test_phase3.py) | Python | -472 | -27 | -119 | -618 |
| [backend/test\_phase3\_defense.py](/backend/test_phase3_defense.py) | Python | -370 | -21 | -88 | -479 |
| [backend/test\_phase4\_supervision.py](/backend/test_phase4_supervision.py) | Python | -472 | -27 | -119 | -618 |
| [backend/test\_phase8\_defenses.py](/backend/test_phase8_defenses.py) | Python | -301 | -9 | -89 | -399 |
| [backend/test\_phase9.py](/backend/test_phase9.py) | Python | -287 | -9 | -72 | -368 |
| [backend/test\_sequential\_defenses.py](/backend/test_sequential_defenses.py) | Python | -91 | -5 | -15 | -111 |
| [backend/test\_student\_dashboard.py](/backend/test_student_dashboard.py) | Python | -71 | -4 | -18 | -93 |
| [backend/test\_supervision\_auth.py](/backend/test_supervision_auth.py) | Python | 0 | 0 | -1 | -1 |
| [backend/test\_thesis\_defense.py](/backend/test_thesis_defense.py) | Python | 0 | 0 | -1 | -1 |
| [backend/test\_thesis\_evaluation.py](/backend/test_thesis_evaluation.py) | Python | -128 | -8 | -18 | -154 |
| [backend/utils/\_\_init\_\_.py](/backend/utils/__init__.py) | Python | 0 | -1 | -1 | -2 |
| [backend/utils/decorators.py](/backend/utils/decorators.py) | Python | -96 | -3 | -22 | -121 |
| [backend/utils/file\_handler.py](/backend/utils/file_handler.py) | Python | -96 | -6 | -34 | -136 |
| [backend/utils/validators.py](/backend/utils/validators.py) | Python | -150 | -4 | -58 | -212 |
| [backend/verify\_srs\_workflow.py](/backend/verify_srs_workflow.py) | Python | -102 | -7 | -19 | -128 |
| [frontend/README.md](/frontend/README.md) | Markdown | 9 | 0 | 8 | 17 |
| [frontend/eslint.config.js](/frontend/eslint.config.js) | JavaScript | 28 | 0 | 2 | 30 |
| [frontend/index.html](/frontend/index.html) | HTML | 13 | 0 | 1 | 14 |
| [frontend/package-lock.json](/frontend/package-lock.json) | JSON | 4,827 | 0 | 1 | 4,828 |
| [frontend/package.json](/frontend/package.json) | JSON | 46 | 0 | 1 | 47 |
| [frontend/public/vite.svg](/frontend/public/vite.svg) | XML | 1 | 0 | 0 | 1 |
| [frontend/src/App.css](/frontend/src/App.css) | CSS | 36 | 1 | 7 | 44 |
| [frontend/src/App.jsx](/frontend/src/App.jsx) | JavaScript JSX | 10 | 0 | 2 | 12 |
| [frontend/src/assets/react.svg](/frontend/src/assets/react.svg) | XML | 1 | 0 | 0 | 1 |
| [frontend/src/components/NotificationBell.jsx](/frontend/src/components/NotificationBell.jsx) | JavaScript JSX | 52 | 7 | 11 | 70 |
| [frontend/src/components/NotificationDropdown.css](/frontend/src/components/NotificationDropdown.css) | CSS | 261 | 2 | 44 | 307 |
| [frontend/src/components/NotificationDropdown.jsx](/frontend/src/components/NotificationDropdown.jsx) | JavaScript JSX | 200 | 8 | 22 | 230 |
| [frontend/src/index.css](/frontend/src/index.css) | CSS | 98 | 25 | 23 | 146 |
| [frontend/src/main.jsx](/frontend/src/main.jsx) | JavaScript JSX | 12 | 0 | 1 | 13 |
| [frontend/src/pages/Coordinator/CoordinatorDashboard.css](/frontend/src/pages/Coordinator/CoordinatorDashboard.css) | CSS | 760 | 17 | 122 | 899 |
| [frontend/src/pages/Coordinator/CoordinatorDashboard.jsx](/frontend/src/pages/Coordinator/CoordinatorDashboard.jsx) | JavaScript JSX | 425 | 6 | 34 | 465 |
| [frontend/src/pages/Coordinator/CoordinatorDocuments.css](/frontend/src/pages/Coordinator/CoordinatorDocuments.css) | CSS | 453 | 11 | 70 | 534 |
| [frontend/src/pages/Coordinator/CoordinatorDocuments.jsx](/frontend/src/pages/Coordinator/CoordinatorDocuments.jsx) | JavaScript JSX | 419 | 8 | 43 | 470 |
| [frontend/src/pages/Coordinator/DefenseManagement.css](/frontend/src/pages/Coordinator/DefenseManagement.css) | CSS | 660 | 10 | 103 | 773 |
| [frontend/src/pages/Coordinator/DefenseManagement.jsx](/frontend/src/pages/Coordinator/DefenseManagement.jsx) | JavaScript JSX | 657 | 10 | 75 | 742 |
| [frontend/src/pages/Coordinator/GradeManagement.css](/frontend/src/pages/Coordinator/GradeManagement.css) | CSS | 510 | 11 | 85 | 606 |
| [frontend/src/pages/Coordinator/GradeManagement.jsx](/frontend/src/pages/Coordinator/GradeManagement.jsx) | JavaScript JSX | 596 | 4 | 53 | 653 |
| [frontend/src/pages/Coordinator/ProposalManagement.css](/frontend/src/pages/Coordinator/ProposalManagement.css) | CSS | 347 | 6 | 60 | 413 |
| [frontend/src/pages/Coordinator/ProposalManagement.jsx](/frontend/src/pages/Coordinator/ProposalManagement.jsx) | JavaScript JSX | 546 | 2 | 56 | 604 |
| [frontend/src/pages/Coordinator/SupervisorAllocation.css](/frontend/src/pages/Coordinator/SupervisorAllocation.css) | CSS | 620 | 12 | 94 | 726 |
| [frontend/src/pages/Coordinator/SupervisorAllocation.jsx](/frontend/src/pages/Coordinator/SupervisorAllocation.jsx) | JavaScript JSX | 493 | 4 | 44 | 541 |
| [frontend/src/pages/Login.css](/frontend/src/pages/Login.css) | CSS | 282 | 4 | 48 | 334 |
| [frontend/src/pages/Login.jsx](/frontend/src/pages/Login.jsx) | JavaScript JSX | 151 | 5 | 22 | 178 |
| [frontend/src/pages/Panel/AssignedDefenses.css](/frontend/src/pages/Panel/AssignedDefenses.css) | CSS | 491 | 11 | 83 | 585 |
| [frontend/src/pages/Panel/AssignedDefenses.jsx](/frontend/src/pages/Panel/AssignedDefenses.jsx) | JavaScript JSX | 538 | 6 | 49 | 593 |
| [frontend/src/pages/Panel/DefenseEvaluation.css](/frontend/src/pages/Panel/DefenseEvaluation.css) | CSS | 345 | 12 | 62 | 419 |
| [frontend/src/pages/Panel/DefenseEvaluation.jsx](/frontend/src/pages/Panel/DefenseEvaluation.jsx) | JavaScript JSX | 432 | 7 | 50 | 489 |
| [frontend/src/pages/Panel/EvaluationsList.css](/frontend/src/pages/Panel/EvaluationsList.css) | CSS | 511 | 8 | 76 | 595 |
| [frontend/src/pages/Panel/EvaluationsList.jsx](/frontend/src/pages/Panel/EvaluationsList.jsx) | JavaScript JSX | 293 | 8 | 33 | 334 |
| [frontend/src/pages/Panel/PanelDashboard.css](/frontend/src/pages/Panel/PanelDashboard.css) | CSS | 646 | 11 | 92 | 749 |
| [frontend/src/pages/Panel/PanelDashboard.jsx](/frontend/src/pages/Panel/PanelDashboard.jsx) | JavaScript JSX | 456 | 12 | 54 | 522 |
| [frontend/src/pages/Panel/ProposalReview.css](/frontend/src/pages/Panel/ProposalReview.css) | CSS | 880 | 10 | 132 | 1,022 |
| [frontend/src/pages/Panel/ProposalReview.jsx](/frontend/src/pages/Panel/ProposalReview.jsx) | JavaScript JSX | 740 | 21 | 66 | 827 |
| [frontend/src/pages/Register.css](/frontend/src/pages/Register.css) | CSS | 70 | 3 | 16 | 89 |
| [frontend/src/pages/Register.jsx](/frontend/src/pages/Register.jsx) | JavaScript JSX | 372 | 2 | 38 | 412 |
| [frontend/src/pages/Student/DocumentsPage.css](/frontend/src/pages/Student/DocumentsPage.css) | CSS | 445 | 11 | 68 | 524 |
| [frontend/src/pages/Student/DocumentsPage.jsx](/frontend/src/pages/Student/DocumentsPage.jsx) | JavaScript JSX | 613 | 12 | 62 | 687 |
| [frontend/src/pages/Student/Logbook.css](/frontend/src/pages/Student/Logbook.css) | CSS | 443 | 9 | 70 | 522 |
| [frontend/src/pages/Student/LogbookPage.jsx](/frontend/src/pages/Student/LogbookPage.jsx) | JavaScript JSX | 518 | 10 | 56 | 584 |
| [frontend/src/pages/Student/MyGrade.css](/frontend/src/pages/Student/MyGrade.css) | CSS | 305 | 7 | 52 | 364 |
| [frontend/src/pages/Student/MyGrade.jsx](/frontend/src/pages/Student/MyGrade.jsx) | JavaScript JSX | 268 | 3 | 32 | 303 |
| [frontend/src/pages/Student/PartnerMatching.css](/frontend/src/pages/Student/PartnerMatching.css) | CSS | 1,161 | 10 | 175 | 1,346 |
| [frontend/src/pages/Student/PartnerMatching.jsx](/frontend/src/pages/Student/PartnerMatching.jsx) | JavaScript JSX | 703 | 11 | 45 | 759 |
| [frontend/src/pages/Student/ProposalStatus.css](/frontend/src/pages/Student/ProposalStatus.css) | CSS | 590 | 13 | 105 | 708 |
| [frontend/src/pages/Student/ProposalStatus.jsx](/frontend/src/pages/Student/ProposalStatus.jsx) | JavaScript JSX | 578 | 20 | 44 | 642 |
| [frontend/src/pages/Student/ProposalSubmit.css](/frontend/src/pages/Student/ProposalSubmit.css) | CSS | 384 | 10 | 67 | 461 |
| [frontend/src/pages/Student/ProposalSubmit.jsx](/frontend/src/pages/Student/ProposalSubmit.jsx) | JavaScript JSX | 601 | 20 | 68 | 689 |
| [frontend/src/pages/Student/StudentDashboard.css](/frontend/src/pages/Student/StudentDashboard.css) | CSS | 1,546 | 34 | 252 | 1,832 |
| [frontend/src/pages/Student/StudentDashboard.jsx](/frontend/src/pages/Student/StudentDashboard.jsx) | JavaScript JSX | 788 | 21 | 53 | 862 |
| [frontend/src/pages/Student/StudentDefense.css](/frontend/src/pages/Student/StudentDefense.css) | CSS | 842 | 15 | 125 | 982 |
| [frontend/src/pages/Student/StudentDefense.jsx](/frontend/src/pages/Student/StudentDefense.jsx) | JavaScript JSX | 635 | 19 | 52 | 706 |
| [frontend/src/pages/Student/StudentProfile.css](/frontend/src/pages/Student/StudentProfile.css) | CSS | 522 | 32 | 76 | 630 |
| [frontend/src/pages/Student/StudentProfile.jsx](/frontend/src/pages/Student/StudentProfile.jsx) | JavaScript JSX | 447 | 19 | 24 | 490 |
| [frontend/src/pages/Student/StudentProgress.css](/frontend/src/pages/Student/StudentProgress.css) | CSS | 699 | 11 | 107 | 817 |
| [frontend/src/pages/Student/StudentProgress.jsx](/frontend/src/pages/Student/StudentProgress.jsx) | JavaScript JSX | 782 | 15 | 71 | 868 |
| [frontend/src/pages/Supervisor/DefenseEvaluations.css](/frontend/src/pages/Supervisor/DefenseEvaluations.css) | CSS | 337 | 2 | 43 | 382 |
| [frontend/src/pages/Supervisor/DefenseEvaluations.jsx](/frontend/src/pages/Supervisor/DefenseEvaluations.jsx) | JavaScript JSX | 347 | 1 | 34 | 382 |
| [frontend/src/pages/Supervisor/Evaluation.css](/frontend/src/pages/Supervisor/Evaluation.css) | CSS | 802 | 14 | 122 | 938 |
| [frontend/src/pages/Supervisor/Evaluation.jsx](/frontend/src/pages/Supervisor/Evaluation.jsx) | JavaScript JSX | 629 | 22 | 68 | 719 |
| [frontend/src/pages/Supervisor/EvaluationsList.css](/frontend/src/pages/Supervisor/EvaluationsList.css) | CSS | 1,017 | 16 | 162 | 1,195 |
| [frontend/src/pages/Supervisor/EvaluationsList.jsx](/frontend/src/pages/Supervisor/EvaluationsList.jsx) | JavaScript JSX | 844 | 15 | 63 | 922 |
| [frontend/src/pages/Supervisor/LogbookReview.css](/frontend/src/pages/Supervisor/LogbookReview.css) | CSS | 838 | 10 | 131 | 979 |
| [frontend/src/pages/Supervisor/LogbookReview.jsx](/frontend/src/pages/Supervisor/LogbookReview.jsx) | JavaScript JSX | 635 | 6 | 67 | 708 |
| [frontend/src/pages/Supervisor/Meetings.css](/frontend/src/pages/Supervisor/Meetings.css) | CSS | 762 | 12 | 127 | 901 |
| [frontend/src/pages/Supervisor/Meetings.jsx](/frontend/src/pages/Supervisor/Meetings.jsx) | JavaScript JSX | 776 | 9 | 74 | 859 |
| [frontend/src/pages/Supervisor/StudentProgress.css](/frontend/src/pages/Supervisor/StudentProgress.css) | CSS | 584 | 10 | 80 | 674 |
| [frontend/src/pages/Supervisor/StudentProgress.jsx](/frontend/src/pages/Supervisor/StudentProgress.jsx) | JavaScript JSX | 201 | 11 | 17 | 229 |
| [frontend/src/pages/Supervisor/SupervisorDashboard.css](/frontend/src/pages/Supervisor/SupervisorDashboard.css) | CSS | 872 | 15 | 134 | 1,021 |
| [frontend/src/pages/Supervisor/SupervisorDashboard.jsx](/frontend/src/pages/Supervisor/SupervisorDashboard.jsx) | JavaScript JSX | 695 | 27 | 57 | 779 |
| [frontend/src/pages/Supervisor/SupervisorDocuments.css](/frontend/src/pages/Supervisor/SupervisorDocuments.css) | CSS | 453 | 11 | 70 | 534 |
| [frontend/src/pages/Supervisor/SupervisorDocuments.jsx](/frontend/src/pages/Supervisor/SupervisorDocuments.jsx) | JavaScript JSX | 423 | 8 | 43 | 474 |
| [frontend/src/pages/Supervisor/SupervisorProgress.css](/frontend/src/pages/Supervisor/SupervisorProgress.css) | CSS | 547 | 6 | 80 | 633 |
| [frontend/src/pages/Supervisor/SupervisorProgress.jsx](/frontend/src/pages/Supervisor/SupervisorProgress.jsx) | JavaScript JSX | 896 | 12 | 77 | 985 |
| [frontend/src/pages/Supervisor/SupervisorStudents.css](/frontend/src/pages/Supervisor/SupervisorStudents.css) | CSS | 962 | 17 | 158 | 1,137 |
| [frontend/src/pages/Supervisor/SupervisorStudents.jsx](/frontend/src/pages/Supervisor/SupervisorStudents.jsx) | JavaScript JSX | 729 | 8 | 63 | 800 |
| [frontend/src/routes/AppRoutes.jsx](/frontend/src/routes/AppRoutes.jsx) | JavaScript JSX | 281 | 28 | 31 | 340 |
| [frontend/src/services/api.js](/frontend/src/services/api.js) | JavaScript | 32 | 1 | 7 | 40 |
| [frontend/src/services/authService.js](/frontend/src/services/authService.js) | JavaScript | 36 | 1 | 9 | 46 |
| [frontend/src/services/dashboardService.js](/frontend/src/services/dashboardService.js) | JavaScript | 49 | 5 | 6 | 60 |
| [frontend/src/services/defenseEvaluationService.js](/frontend/src/services/defenseEvaluationService.js) | JavaScript | 119 | 10 | 14 | 143 |
| [frontend/src/services/defenseService.js](/frontend/src/services/defenseService.js) | JavaScript | 191 | 9 | 12 | 212 |
| [frontend/src/services/documentService.js](/frontend/src/services/documentService.js) | JavaScript | 158 | 11 | 20 | 189 |
| [frontend/src/services/evaluationService.js](/frontend/src/services/evaluationService.js) | JavaScript | 28 | 31 | 10 | 69 |
| [frontend/src/services/gradeService.js](/frontend/src/services/gradeService.js) | JavaScript | 101 | 9 | 14 | 124 |
| [frontend/src/services/logbookService.js](/frontend/src/services/logbookService.js) | JavaScript | 112 | 8 | 12 | 132 |
| [frontend/src/services/meetingService.js](/frontend/src/services/meetingService.js) | JavaScript | 86 | 6 | 10 | 102 |
| [frontend/src/services/milestoneService.js](/frontend/src/services/milestoneService.js) | JavaScript | 47 | 7 | 11 | 65 |
| [frontend/src/services/notificationService.js](/frontend/src/services/notificationService.js) | JavaScript | 16 | 26 | 7 | 49 |
| [frontend/src/services/progressService.js](/frontend/src/services/progressService.js) | JavaScript | 39 | 6 | 10 | 55 |
| [frontend/src/services/proposalService.js](/frontend/src/services/proposalService.js) | JavaScript | 56 | 51 | 15 | 122 |
| [frontend/src/services/supervisionService.js](/frontend/src/services/supervisionService.js) | JavaScript | 85 | 6 | 10 | 101 |
| [frontend/src/services/supervisorEvaluationService.js](/frontend/src/services/supervisorEvaluationService.js) | JavaScript | 67 | 3 | 6 | 76 |
| [frontend/src/utils/validators.js](/frontend/src/utils/validators.js) | JavaScript | 27 | 0 | 5 | 32 |
| [frontend/test-dashboard.html](/frontend/test-dashboard.html) | HTML | 43 | 0 | 11 | 54 |
| [frontend/vite.config.js](/frontend/vite.config.js) | JavaScript | 5 | 1 | 2 | 8 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details