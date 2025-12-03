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
