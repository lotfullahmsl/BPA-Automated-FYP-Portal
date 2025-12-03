"""
Document routes for FYP Management System
Phase 1: Document upload and download

User Flow: Ahmed uploads "AI_Disease_Diagnosis.pdf"
"""
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.document import db, Document
from models.user import Student
from utils.file_handler import handle_file_upload, get_file_path, file_exists
from services.turnitin_service import submit_to_turnitin, simulate_plagiarism_completion
from utils.decorators import require_role
import os

bp = Blueprint('documents', __name__)


@bp.route('/upload', methods=['POST'])
@jwt_required()
@require_role(['student'])
def upload_document():
    """
    Upload document (PDF)
    
    User Flow: Ahmed uploads proposal PDF (8.5 MB)
    """
    try:
        user_id = get_jwt_identity()
        
        # Get student info
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        if not student.group_id:
            return jsonify({'success': False, 'error': 'You must be in a group to upload documents'}), 400
        
        # Get file and document type
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'No file provided'}), 400
        
        file = request.files['file']
        document_type = request.form.get('document_type', 'proposal')
        
        # Validate document type
        valid_types = ['proposal', 'srs', 'thesis', 'presentation', 'other']
        if document_type not in valid_types:
            return jsonify({'success': False, 'error': f'Invalid document type. Must be one of: {", ".join(valid_types)}'}), 400
        
        # Handle file upload
        file_info, error = handle_file_upload(file, document_type, student.group_id, user_id)
        
        if error:
            return jsonify({'success': False, 'error': error}), 400
        
        # Create document record
        document = Document(
            uploaded_by=user_id,
            group_id=student.group_id,
            document_type=document_type,
            file_name=file_info['file_name'],
            file_path=file_info['file_path'],
            file_size=file_info['file_size'],
            file_checksum=file_info['file_checksum']
        )
        
        db.session.add(document)
        db.session.commit()
        
        # Trigger plagiarism check for proposal and thesis
        if document_type in ['proposal', 'thesis']:
            turnitin_id = submit_to_turnitin(
                document.document_id,
                file_info['file_path'],
                file_info['original_filename']
            )
            
            # Simulate completion after a delay (in production, this would be done by background task)
            # For testing, we'll complete it immediately
            from models.document import PlagiarismReport
            report = PlagiarismReport.query.filter_by(document_id=document.document_id).first()
            if report:
                simulate_plagiarism_completion(report.report_id)
        
        return jsonify({
            'success': True,
            'message': 'Document uploaded successfully',
            'document': document.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Upload failed: {str(e)}'}), 500


@bp.route('/<int:document_id>', methods=['GET'])
@jwt_required()
def get_document_info(document_id):
    """Get document information"""
    try:
        document = Document.query.get(document_id)
        
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        # Include plagiarism report if exists
        doc_dict = document.to_dict()
        if document.plagiarism_report:
            doc_dict['plagiarism_report'] = document.plagiarism_report.to_dict()
        
        return jsonify({
            'success': True,
            'document': doc_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:document_id>/download', methods=['GET'])
@jwt_required()
def download_document(document_id):
    """Download document file"""
    try:
        document = Document.query.get(document_id)
        
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        if not file_exists(document.file_path):
            return jsonify({'success': False, 'error': 'File not found on server'}), 404
        
        return send_file(
            document.file_path,
            as_attachment=True,
            download_name=document.file_name,
            mimetype='application/pdf'
        )
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
@jwt_required()
def get_group_documents(group_id):
    """Get all documents for a group"""
    try:
        document_type = request.args.get('type')
        
        query = Document.query.filter_by(group_id=group_id)
        if document_type:
            query = query.filter_by(document_type=document_type)
        
        documents = query.order_by(Document.upload_date.desc()).all()
        
        # Include plagiarism reports
        docs_with_reports = []
        for doc in documents:
            doc_dict = doc.to_dict()
            if doc.plagiarism_report:
                doc_dict['plagiarism_report'] = doc.plagiarism_report.to_dict()
            docs_with_reports.append(doc_dict)
        
        return jsonify({
            'success': True,
            'documents': docs_with_reports,
            'count': len(documents)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
