# Details

Date : 2025-12-10 23:41:14

Directory f:\\Bahria University On Campus\\BSE-5A\\BPA\\Fyp Process automation\\backend

Total : 81 files,  13471 codes, 944 comments, 3398 blanks, all 17813 lines

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [backend/README.md](/backend/README.md) | Markdown | 150 | 0 | 39 | 189 |
| [backend/add\_presentation\_fields.py](/backend/add_presentation_fields.py) | Python | 48 | 2 | 9 | 59 |
| [backend/app.py](/backend/app.py) | Python | 174 | 12 | 29 | 215 |
| [backend/check\_all\_defenses.py](/backend/check_all_defenses.py) | Python | 67 | 2 | 10 | 79 |
| [backend/check\_all\_proposals.py](/backend/check_all_proposals.py) | Python | 18 | 1 | 3 | 22 |
| [backend/check\_coordinators.py](/backend/check_coordinators.py) | Python | 20 | 1 | 4 | 25 |
| [backend/check\_faculty.py](/backend/check_faculty.py) | Python | 23 | 0 | 4 | 27 |
| [backend/check\_groups\_supervision.py](/backend/check_groups_supervision.py) | Python | 52 | 5 | 12 | 69 |
| [backend/check\_logbook\_entries.py](/backend/check_logbook_entries.py) | Python | 30 | 0 | 7 | 37 |
| [backend/check\_panel\_data.py](/backend/check_panel_data.py) | Python | 22 | 1 | 5 | 28 |
| [backend/check\_proposals\_defenses.py](/backend/check_proposals_defenses.py) | Python | 19 | 2 | 4 | 25 |
| [backend/check\_supervisions.py](/backend/check_supervisions.py) | Python | 28 | 2 | 7 | 37 |
| [backend/check\_user\_role.py](/backend/check_user_role.py) | Python | 27 | 2 | 7 | 36 |
| [backend/config.py](/backend/config.py) | Python | 58 | 11 | 19 | 88 |
| [backend/create\_logbook\_table.py](/backend/create_logbook_table.py) | Python | 49 | 2 | 8 | 59 |
| [backend/create\_notifications\_table.py](/backend/create_notifications_table.py) | Python | 11 | 1 | 4 | 16 |
| [backend/create\_supervisor\_evaluations\_table.py](/backend/create_supervisor_evaluations_table.py) | Python | 38 | 2 | 6 | 46 |
| [backend/ensure\_coordinator.py](/backend/ensure_coordinator.py) | Python | 37 | 3 | 6 | 46 |
| [backend/fix\_group2\_supervisor.py](/backend/fix_group2_supervisor.py) | Python | 25 | 2 | 7 | 34 |
| [backend/fix\_supervision\_mismatch.py](/backend/fix_supervision_mismatch.py) | Python | 39 | 2 | 11 | 52 |
| [backend/init\_db.py](/backend/init_db.py) | Python | 259 | 9 | 32 | 300 |
| [backend/models/\_\_init\_\_.py](/backend/models/__init__.py) | Python | 0 | 1 | 1 | 2 |
| [backend/models/defense.py](/backend/models/defense.py) | Python | 138 | 4 | 25 | 167 |
| [backend/models/document.py](/backend/models/document.py) | Python | 107 | 1 | 19 | 127 |
| [backend/models/grade.py](/backend/models/grade.py) | Python | 104 | 6 | 20 | 130 |
| [backend/models/group.py](/backend/models/group.py) | Python | 203 | 6 | 35 | 244 |
| [backend/models/logbook.py](/backend/models/logbook.py) | Python | 53 | 3 | 10 | 66 |
| [backend/models/notification.py](/backend/models/notification.py) | Python | 78 | 2 | 18 | 98 |
| [backend/models/proposal.py](/backend/models/proposal.py) | Python | 144 | 2 | 20 | 166 |
| [backend/models/supervision.py](/backend/models/supervision.py) | Python | 154 | 5 | 29 | 188 |
| [backend/models/supervisor\_evaluation.py](/backend/models/supervisor_evaluation.py) | Python | 66 | 5 | 13 | 84 |
| [backend/models/user.py](/backend/models/user.py) | Python | 150 | 1 | 26 | 177 |
| [backend/requirements.txt](/backend/requirements.txt) | pip requirements | 17 | 0 | 1 | 18 |
| [backend/reset\_and\_setup\_users.py](/backend/reset_and_setup_users.py) | Python | 271 | 13 | 44 | 328 |
| [backend/reset\_srs\_defense.py](/backend/reset_srs_defense.py) | Python | 36 | 4 | 10 | 50 |
| [backend/routes/\_\_init\_\_.py](/backend/routes/__init__.py) | Python | 0 | 1 | 1 | 2 |
| [backend/routes/auth\_routes.py](/backend/routes/auth_routes.py) | Python | 312 | 30 | 88 | 430 |
| [backend/routes/coordinator\_routes.py](/backend/routes/coordinator_routes.py) | Python | 395 | 37 | 105 | 537 |
| [backend/routes/defense\_routes.py](/backend/routes/defense_routes.py) | Python | 1,119 | 119 | 277 | 1,515 |
| [backend/routes/document\_routes.py](/backend/routes/document_routes.py) | Python | 323 | 28 | 99 | 450 |
| [backend/routes/evaluation\_routes.py](/backend/routes/evaluation_routes.py) | Python | 283 | 35 | 68 | 386 |
| [backend/routes/grade\_routes.py](/backend/routes/grade_routes.py) | Python | 504 | 55 | 143 | 702 |
| [backend/routes/logbook\_routes.py](/backend/routes/logbook_routes.py) | Python | 398 | 32 | 117 | 547 |
| [backend/routes/meeting\_routes.py](/backend/routes/meeting_routes.py) | Python | 289 | 22 | 79 | 390 |
| [backend/routes/milestone\_routes.py](/backend/routes/milestone_routes.py) | Python | 232 | 15 | 73 | 320 |
| [backend/routes/notification\_routes.py](/backend/routes/notification_routes.py) | Python | 144 | 17 | 45 | 206 |
| [backend/routes/partner\_routes.py](/backend/routes/partner_routes.py) | Python | 600 | 45 | 162 | 807 |
| [backend/routes/progress\_routes.py](/backend/routes/progress_routes.py) | Python | 226 | 18 | 69 | 313 |
| [backend/routes/proposal\_routes.py](/backend/routes/proposal_routes.py) | Python | 166 | 14 | 46 | 226 |
| [backend/routes/student\_routes.py](/backend/routes/student_routes.py) | Python | 339 | 35 | 86 | 460 |
| [backend/routes/supervisor\_evaluation\_routes.py](/backend/routes/supervisor_evaluation_routes.py) | Python | 202 | 19 | 52 | 273 |
| [backend/routes/supervisor\_routes.py](/backend/routes/supervisor_routes.py) | Python | 665 | 65 | 165 | 895 |
| [backend/services/\_\_init\_\_.py](/backend/services/__init__.py) | Python | 0 | 1 | 1 | 2 |
| [backend/services/auth\_service.py](/backend/services/auth_service.py) | Python | 62 | 0 | 22 | 84 |
| [backend/services/defense\_service.py](/backend/services/defense_service.py) | Python | 0 | 2 | 1 | 3 |
| [backend/services/email\_service.py](/backend/services/email_service.py) | Python | 272 | 1 | 110 | 383 |
| [backend/services/github\_service.py](/backend/services/github_service.py) | Python | 0 | 2 | 1 | 3 |
| [backend/services/proposal\_service.py](/backend/services/proposal_service.py) | Python | 148 | 13 | 34 | 195 |
| [backend/services/turnitin\_service.py](/backend/services/turnitin_service.py) | Python | 104 | 17 | 47 | 168 |
| [backend/setup\_phase2\_users.py](/backend/setup_phase2_users.py) | Python | 100 | 5 | 18 | 123 |
| [backend/test\_coordinator\_dashboard.py](/backend/test_coordinator_dashboard.py) | Python | 0 | 0 | 1 | 1 |
| [backend/test\_logbook.py](/backend/test_logbook.py) | Python | 57 | 3 | 14 | 74 |
| [backend/test\_phase0.py](/backend/test_phase0.py) | Python | 321 | 19 | 79 | 419 |
| [backend/test\_phase1.py](/backend/test_phase1.py) | Python | 340 | 20 | 90 | 450 |
| [backend/test\_phase10\_student\_dashboard.py](/backend/test_phase10_student_dashboard.py) | Python | 76 | 2 | 19 | 97 |
| [backend/test\_phase2.py](/backend/test_phase2.py) | Python | 443 | 26 | 108 | 577 |
| [backend/test\_phase3.py](/backend/test_phase3.py) | Python | 472 | 27 | 119 | 618 |
| [backend/test\_phase3\_defense.py](/backend/test_phase3_defense.py) | Python | 370 | 21 | 88 | 479 |
| [backend/test\_phase4\_supervision.py](/backend/test_phase4_supervision.py) | Python | 472 | 27 | 119 | 618 |
| [backend/test\_phase8\_defenses.py](/backend/test_phase8_defenses.py) | Python | 301 | 9 | 89 | 399 |
| [backend/test\_phase9.py](/backend/test_phase9.py) | Python | 287 | 9 | 72 | 368 |
| [backend/test\_sequential\_defenses.py](/backend/test_sequential_defenses.py) | Python | 91 | 5 | 15 | 111 |
| [backend/test\_student\_dashboard.py](/backend/test_student_dashboard.py) | Python | 71 | 4 | 18 | 93 |
| [backend/test\_supervision\_auth.py](/backend/test_supervision_auth.py) | Python | 0 | 0 | 1 | 1 |
| [backend/test\_thesis\_defense.py](/backend/test_thesis_defense.py) | Python | 0 | 0 | 1 | 1 |
| [backend/test\_thesis\_evaluation.py](/backend/test_thesis_evaluation.py) | Python | 128 | 8 | 18 | 154 |
| [backend/utils/\_\_init\_\_.py](/backend/utils/__init__.py) | Python | 0 | 1 | 1 | 2 |
| [backend/utils/decorators.py](/backend/utils/decorators.py) | Python | 96 | 3 | 22 | 121 |
| [backend/utils/file\_handler.py](/backend/utils/file_handler.py) | Python | 96 | 6 | 34 | 136 |
| [backend/utils/validators.py](/backend/utils/validators.py) | Python | 150 | 4 | 58 | 212 |
| [backend/verify\_srs\_workflow.py](/backend/verify_srs_workflow.py) | Python | 102 | 7 | 19 | 128 |

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)