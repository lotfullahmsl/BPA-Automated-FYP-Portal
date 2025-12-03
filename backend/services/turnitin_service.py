"""
Turnitin service for FYP Management System
Phase 1: Plagiarism detection

User Flow: Ahmed's proposal → 18% similarity score

NOTE: This is a simulated implementation. In production, integrate with actual Turnitin API.
"""
import requests
import random
from flask import current_app
from models.document import db, PlagiarismReport
from datetime import datetime


def submit_to_turnitin(document_id, file_path, title):
    """
    Submit document to Turnitin for plagiarism check
    
    Args:
        document_id (int): Document ID
        file_path (str): Path to PDF file
        title (str): Document title
    
    Returns:
        str: Turnitin submission ID
    
    User Flow: Submit Ahmed's proposal to Turnitin
    
    NOTE: This is simulated. Replace with actual Turnitin API integration.
    """
    try:
        # SIMULATED: In production, use actual Turnitin API
        # turnitin_api_url = current_app.config['TURNITIN_API_URL']
        # turnitin_api_key = current_app.config['TURNITIN_API_KEY']
        
        # For now, generate a simulated Turnitin ID
        turnitin_id = f"TII-{document_id}-{int(datetime.utcnow().timestamp())}"
        
        # Create plagiarism report with "processing" status
        report = PlagiarismReport(
            document_id=document_id,
            turnitin_id=turnitin_id,
            status='processing'
        )
        db.session.add(report)
        db.session.commit()
        
        print(f"✅ Document {document_id} submitted to Turnitin: {turnitin_id}")
        
        return turnitin_id
    
    except Exception as e:
        print(f"❌ Error submitting to Turnitin: {str(e)}")
        return None


def check_plagiarism_status(report_id):
    """
    Check plagiarism report status
    
    Args:
        report_id (int): Plagiarism report ID
    
    Returns:
        dict: Report status and results
    
    User Flow: Poll Turnitin every 60 seconds until complete
    
    NOTE: This is simulated. Replace with actual Turnitin API.
    """
    try:
        report = PlagiarismReport.query.get(report_id)
        
        if not report:
            return {'error': 'Report not found'}
        
        if report.status == 'completed':
            return {
                'status': 'completed',
                'similarity_score': float(report.similarity_score),
                'report_url': report.report_url
            }
        
        if report.status == 'failed':
            return {'status': 'failed', 'error': 'Plagiarism check failed'}
        
        # SIMULATED: Check with Turnitin API
        # In production, call Turnitin API to get status
        # response = requests.get(f"{turnitin_api_url}/submissions/{report.turnitin_id}")
        
        # For simulation, randomly complete after some time
        # In production, this would be based on actual Turnitin response
        
        return {'status': 'processing', 'message': 'Plagiarism check in progress'}
    
    except Exception as e:
        return {'error': str(e)}


def simulate_plagiarism_completion(report_id):
    """
    Simulate plagiarism check completion
    
    This function simulates Turnitin completing the analysis.
    In production, this would be triggered by Turnitin webhook or polling.
    
    Args:
        report_id (int): Plagiarism report ID
    
    User Flow: After 15-20 minutes, Turnitin returns 18% similarity
    """
    try:
        report = PlagiarismReport.query.get(report_id)
        
        if not report or report.status != 'processing':
            return False
        
        # SIMULATED: Generate realistic similarity score
        # User Flow: Ahmed's proposal → 18%
        # In production, this comes from Turnitin API
        similarity_score = random.uniform(10.0, 30.0)  # Random between 10-30%
        
        # Update report
        report.similarity_score = round(similarity_score, 2)
        report.status = 'completed'
        report.completed_at = datetime.utcnow()
        report.report_url = f"https://turnitin.com/report/{report.turnitin_id}"  # Simulated URL
        
        db.session.commit()
        
        print(f"✅ Plagiarism check completed: {similarity_score}%")
        
        # Check if score is high (> 25%) and send alert
        if similarity_score > 25:
            from services.email_service import send_plagiarism_alert
            # Get coordinator email and send alert
            # This would be implemented based on your coordinator lookup
            print(f"⚠️  High plagiarism detected: {similarity_score}%")
        
        return True
    
    except Exception as e:
        print(f"❌ Error completing plagiarism check: {str(e)}")
        return False


def get_plagiarism_report(document_id):
    """
    Get plagiarism report for a document
    
    Args:
        document_id (int): Document ID
    
    Returns:
        dict: Plagiarism report data
    """
    try:
        report = PlagiarismReport.query.filter_by(document_id=document_id).first()
        
        if not report:
            return None
        
        return report.to_dict()
    
    except Exception as e:
        return {'error': str(e)}
