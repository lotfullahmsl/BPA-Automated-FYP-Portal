"""
Email service for FYP Management System
Phase 1: Email notifications for proposals

User Flow: Send emails to students and coordinator
"""
from flask_mail import Mail, Message
from flask import current_app
from threading import Thread

mail = Mail()


def send_async_email(app, msg):
    """Send email asynchronously"""
    with app.app_context():
        try:
            mail.send(msg)
        except Exception as e:
            print(f"Error sending email: {str(e)}")


def send_email(subject, recipients, body, html=None):
    """
    Send email
    
    Args:
        subject (str): Email subject
        recipients (list): List of recipient emails
        body (str): Plain text body
        html (str): HTML body (optional)
    """
    try:
        msg = Message(
            subject=subject,
            recipients=recipients if isinstance(recipients, list) else [recipients],
            body=body,
            html=html,
            sender=current_app.config['MAIL_DEFAULT_SENDER']
        )
        
        # Send asynchronously
        app = current_app._get_current_object()
        Thread(target=send_async_email, args=(app, msg)).start()
        
        return True
    except Exception as e:
        print(f"Error preparing email: {str(e)}")
        return False


def send_proposal_submitted_email(student_emails, proposal_title, group_id):
    """
    Send email to students when proposal is submitted
    
    User Flow: Ahmed, Sara, Hassan receive confirmation
    """
    subject = f"Proposal Submitted Successfully - {proposal_title}"
    
    body = f"""
Dear Students,

Your FYP proposal has been submitted successfully!

Group ID: {group_id}
Project Title: {proposal_title}
Status: Submitted for Review

Your proposal will be reviewed by the evaluation panel. You will be notified once the evaluation process begins.

Next Steps:
1. Wait for panel assignment
2. Prepare for proposal defense
3. Continue preliminary research

Best regards,
FYP Management System
    """
    
    return send_email(subject, student_emails, body)


def send_coordinator_notification(coordinator_email, proposal_title, group_id, student_names):
    """
    Send email to coordinator when new proposal is submitted
    
    User Flow: Dr. Tamim receives notification
    """
    subject = f"New Proposal Submitted - Group {group_id}"
    
    body = f"""
Dear Coordinator,

A new FYP proposal has been submitted and requires your attention.

Group ID: {group_id}
Project Title: {proposal_title}
Students: {', '.join(student_names)}
Status: Awaiting Panel Assignment

Please log in to the FYP Management System to review and assign an evaluation panel.

Best regards,
FYP Management System
    """
    
    return send_email(subject, coordinator_email, body)


def send_plagiarism_alert(coordinator_email, proposal_title, group_id, similarity_score):
    """
    Send alert to coordinator if plagiarism score is high
    
    User Flow: Alert if similarity > 25%
    """
    subject = f"⚠️ High Plagiarism Detected - Group {group_id}"
    
    body = f"""
Dear Coordinator,

High plagiarism has been detected in a proposal submission.

Group ID: {group_id}
Project Title: {proposal_title}
Similarity Score: {similarity_score}%
Threshold: 25%

This proposal requires immediate attention. Please review the Turnitin report and take appropriate action.

Best regards,
FYP Management System
    """
    
    return send_email(subject, coordinator_email, body)


def send_panel_assignment_email(faculty_email, faculty_name, proposal_title, group_id, proposal_id):
    """
    Send email to faculty member when assigned to evaluation panel
    
    User Flow: Dr. Ayesha, Dr. Bilal, Dr. Fatima receive assignment
    """
    subject = f"Panel Assignment - Evaluate Proposal: {proposal_title}"
    
    body = f"""
Dear {faculty_name},

You have been assigned as a panel member to evaluate an FYP proposal.

Group ID: {group_id}
Project Title: {proposal_title}
Proposal ID: {proposal_id}

Evaluation Criteria (Total: 100 points):
- Problem Clarity: 0-20 points
- Objectives Clarity: 0-15 points
- Methodology Soundness: 0-25 points
- Innovation/Feasibility: 0-20 points
- Literature Review: 0-10 points
- Presentation Quality: 0-10 points

Please log in to the FYP Management System to:
1. Download and review the proposal document
2. Submit your evaluation scores
3. Provide feedback and comments

Deadline: 7 days from assignment

Best regards,
FYP Management System
    """
    
    return send_email(subject, faculty_email, body)


def send_proposal_result_email(student_emails, proposal_title, result, average_score=None, message=''):
    """
    Send email to students with proposal evaluation result
    
    User Flow: Ahmed, Sara, Hassan receive approval/rejection
    """
    if result == 'approved':
        subject = f"✅ Proposal Approved - {proposal_title}"
        status_message = f"Congratulations! Your proposal has been approved with an average score of {average_score:.2f}/100."
    else:
        subject = f"❌ Proposal Rejected - {proposal_title}"
        status_message = "Unfortunately, your proposal has been rejected."
    
    body = f"""
Dear Students,

Your FYP proposal evaluation has been completed.

Project Title: {proposal_title}
Status: {result.upper()}
{f'Average Score: {average_score:.2f}/100' if average_score else ''}

{status_message}

{message}

{'Next Steps:\n1. Proceed with project implementation\n2. Regular progress meetings with supervisor\n3. Maintain project documentation' if result == 'approved' else 'Next Steps:\n1. Review panel feedback\n2. Address identified issues\n3. Consider resubmitting an improved proposal'}

Best regards,
FYP Management System
    """
    
    return send_email(subject, student_emails, body)



def send_supervisor_assignment_email(supervisor_email, supervisor_name, proposal_title, group_id):
    """
    Send email to supervisor when assigned to a group
    
    User Flow: Dr. Amna receives supervisor assignment
    """
    subject = f"Supervisor Assignment - Group {group_id}: {proposal_title}"
    
    body = f"""
Dear {supervisor_name},

You have been assigned as the supervisor for an FYP group.

Group ID: {group_id}
Project Title: {proposal_title}

As the supervisor, your responsibilities include:
- Regular meetings with the group
- Monitoring project progress
- Reviewing milestones and deliverables
- Providing guidance and feedback
- Evaluating final project

Please log in to the FYP Management System to:
1. View group details and proposal
2. Set up project milestones
3. Schedule initial meeting with students

Best regards,
FYP Management System
    """
    
    return send_email(subject, supervisor_email, body)


def send_milestone_reminder_email(student_emails, milestone_title, deadline, group_id):
    """
    Send reminder email for upcoming milestone deadline
    
    User Flow: Reminder 3 days before deadline
    """
    subject = f"⏰ Milestone Deadline Reminder - {milestone_title}"
    
    body = f"""
Dear Students,

This is a reminder that your milestone deadline is approaching.

Group ID: {group_id}
Milestone: {milestone_title}
Deadline: {deadline}

Please ensure you complete and submit the milestone before the deadline.

Best regards,
FYP Management System
    """
    
    return send_email(subject, student_emails, body)


def send_meeting_reminder_email(recipients, meeting_date, location, agenda):
    """
    Send meeting reminder email
    
    User Flow: Reminder 1 day before meeting
    """
    subject = f"📅 Meeting Reminder - {meeting_date}"
    
    body = f"""
Dear Team,

This is a reminder about your upcoming FYP meeting.

Date & Time: {meeting_date}
Location: {location}
Agenda: {agenda}

Please be prepared and on time.

Best regards,
FYP Management System
    """
    
    return send_email(subject, recipients, body)



def send_defense_invitation_email(faculty_email, faculty_name, proposal_title, defense_date, defense_time, location):
    """
    Send defense invitation to panel member
    
    User Flow: Panel member receives defense invitation
    """
    subject = f"Defense Panel Invitation - {proposal_title}"
    
    body = f"""
Dear {faculty_name},

You have been invited to serve as a panel member for a proposal defense.

Project Title: {proposal_title}
Date: {defense_date.strftime('%B %d, %Y')}
Time: {defense_time.strftime('%I:%M %p')}
Location: {location}

As a panel member, you will evaluate the students' proposal presentation based on:
- Presentation Quality (0-25 points)
- Problem Understanding (0-20 points)
- Solution Approach (0-25 points)
- Technical Knowledge (0-15 points)
- Q&A Performance (0-15 points)

Please log in to the FYP Management System to:
1. Confirm your attendance
2. Review the proposal document
3. Submit your evaluation after the defense

Best regards,
FYP Management System
    """
    
    return send_email(subject, faculty_email, body)


def send_defense_result_email(student_emails, proposal_title, result, average_score):
    """
    Send defense result to students
    
    User Flow: Students receive defense result
    """
    if result == 'pass':
        subject = f"✅ Defense Passed - {proposal_title}"
        status_message = f"Congratulations! You have successfully passed the proposal defense with an average score of {average_score:.2f}/100."
        next_steps = """
Next Steps:
1. Supervisor will be assigned to your group
2. Begin project development
3. Submit regular progress reports
4. Prepare for midterm and final defenses
        """
    else:
        subject = f"❌ Defense Not Passed - {proposal_title}"
        status_message = f"Unfortunately, your proposal defense did not meet the passing criteria. Average score: {average_score:.2f}/100."
        next_steps = """
Next Steps:
1. Review panel feedback carefully
2. Address identified issues
3. Revise your proposal
4. Request rescheduling of defense
        """
    
    body = f"""
Dear Students,

Your proposal defense has been evaluated.

Project Title: {proposal_title}
Result: {result.upper()}
Average Score: {average_score:.2f}/100
Pass Criteria: 60/100

{status_message}

{next_steps}

Best regards,
FYP Management System
    """
    
    return send_email(subject, student_emails, body)
