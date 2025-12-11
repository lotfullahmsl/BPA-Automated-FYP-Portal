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
from datetime import datetime
import os

bp = Blueprint('documents', __name__)


@bp.route('/upload', methods=['POST'])
@jwt_required()
@require_role(['student'])
def upload_document():
    """
    Upload document (PDF) with version control
    
    User Flow: Ahmed uploads proposal PDF (8.5 MB)
    If same document type exists, creates new version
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
        changes_description = request.form.get('changes_description', '')
        
        # Validate document type
        valid_types = ['proposal', 'srs', 'thesis', 'presentation', 'other']
        if document_type not in valid_types:
            return jsonify({'success': False, 'error': f'Invalid document type. Must be one of: {", ".join(valid_types)}'}), 400
        
        # Check if document of same type already exists for this group
        existing_document = Document.query.filter_by(
            group_id=student.group_id,
            document_type=document_type
        ).first()
        
        # Handle file upload
        file_info, error = handle_file_upload(file, document_type, student.group_id, user_id)
        
        if error:
            return jsonify({'success': False, 'error': error}), 400
        
        if existing_document:
            # VERSION CONTROL: Save old version to document_versions
            from models.document import DocumentVersion
            
            old_version = DocumentVersion(
                document_id=existing_document.document_id,
                version_number=existing_document.version,
                file_path=existing_document.file_path,
                uploaded_at=existing_document.upload_date,
                changes_description=f'Previous version (v{existing_document.version})'
            )
            db.session.add(old_version)
            
            # Update existing document with new file
            existing_document.file_name = file_info['file_name']
            existing_document.file_path = file_info['file_path']
            existing_document.file_size = file_info['file_size']
            existing_document.file_checksum = file_info['file_checksum']
            existing_document.version += 1
            existing_document.upload_date = datetime.utcnow()
            existing_document.uploaded_by = user_id
            
            db.session.commit()
            
            # Trigger plagiarism check for proposal and thesis
            if document_type in ['proposal', 'thesis']:
                turnitin_id = submit_to_turnitin(
                    existing_document.document_id,
                    file_info['file_path'],
                    file_info['original_filename']
                )
                
                # Simulate completion
                from models.document import PlagiarismReport
                report = PlagiarismReport.query.filter_by(document_id=existing_document.document_id).first()
                if report:
                    simulate_plagiarism_completion(report.report_id)
            
            return jsonify({
                'success': True,
                'message': f'Document updated to version {existing_document.version}',
                'document': existing_document.to_dict(),
                'is_new_version': True,
                'version': existing_document.version
            }), 201
        else:
            # Create new document record
            document = Document(
                uploaded_by=user_id,
                group_id=student.group_id,
                document_type=document_type,
                file_name=file_info['file_name'],
                file_path=file_info['file_path'],
                file_size=file_info['file_size'],
                file_checksum=file_info['file_checksum'],
                version=1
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
                
                # Simulate completion
                from models.document import PlagiarismReport
                report = PlagiarismReport.query.filter_by(document_id=document.document_id).first()
                if report:
                    simulate_plagiarism_completion(report.report_id)
            
            return jsonify({
                'success': True,
                'message': 'Document uploaded successfully',
                'document': document.to_dict(),
                'is_new_version': False,
                'version': 1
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


@bp.route('/<int:document_id>/view', methods=['GET'])
def view_document(document_id):
    """View document in browser with token authentication"""
    try:
        from flask_jwt_extended import decode_token
        
        # Get token from query parameter for iframe compatibility
        token = request.args.get('token')
        if not token:
            return jsonify({'success': False, 'error': 'Token required'}), 401
        
        try:
            # Verify token
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': 'Invalid token'}), 401
        
        document = Document.query.get(document_id)
        
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        if not file_exists(document.file_path):
            return jsonify({'success': False, 'error': 'File not found on server'}), 404
        
        return send_file(
            document.file_path,
            as_attachment=False,  # View in browser, not download
            download_name=document.file_name,
            mimetype='application/pdf'
        )
    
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
    """Get all documents for a group with version history"""
    try:
        from models.document import DocumentVersion
        
        document_type = request.args.get('type')
        
        query = Document.query.filter_by(group_id=group_id)
        if document_type:
            query = query.filter_by(document_type=document_type)
        
        documents = query.order_by(Document.upload_date.desc()).all()
        
        # Include plagiarism reports and version history
        docs_with_reports = []
        for doc in documents:
            doc_dict = doc.to_dict()
            if doc.plagiarism_report:
                doc_dict['plagiarism_report'] = doc.plagiarism_report.to_dict()
            
            # Get version history
            versions = DocumentVersion.query.filter_by(document_id=doc.document_id).order_by(DocumentVersion.version_number.asc()).all()
            doc_dict['versions'] = [v.to_dict() for v in versions]
            
            docs_with_reports.append(doc_dict)
        
        return jsonify({
            'success': True,
            'documents': docs_with_reports,
            'count': len(documents)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:document_id>/versions', methods=['GET'])
@jwt_required()
def get_document_versions(document_id):
    """Get version history for a document"""
    try:
        from models.document import DocumentVersion
        
        document = Document.query.get(document_id)
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        versions = DocumentVersion.query.filter_by(document_id=document_id).order_by(DocumentVersion.version_number.desc()).all()
        
        return jsonify({
            'success': True,
            'document': document.to_dict(),
            'versions': [v.to_dict() for v in versions],
            'total_versions': len(versions) + 1  # +1 for current version
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/version/<int:version_id>/download', methods=['GET'])
@jwt_required()
def download_document_version(version_id):
    """Download a specific version of a document"""
    try:
        from models.document import DocumentVersion
        
        version = DocumentVersion.query.get(version_id)
        
        if not version:
            return jsonify({'success': False, 'error': 'Version not found'}), 404
        
        if not file_exists(version.file_path):
            return jsonify({'success': False, 'error': 'File not found on server'}), 404
        
        # Get original document for filename
        document = Document.query.get(version.document_id)
        filename = f"v{version.version_number}_{document.file_name}" if document else f"version_{version.version_number}.pdf"
        
        return send_file(
            version.file_path,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:document_id>', methods=['DELETE'])
@jwt_required()
@require_role(['student'])
def delete_document(document_id):
    """Delete document and all its versions"""
    try:
        from models.document import DocumentVersion
        
        user_id = get_jwt_identity()
        
        document = Document.query.get(document_id)
        
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        # Get student info to verify group ownership
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        # Verify the document belongs to the student's group
        if document.group_id != student.group_id:
            return jsonify({'success': False, 'error': 'You can only delete documents from your own group'}), 403
        
        # Delete all version files
        versions = DocumentVersion.query.filter_by(document_id=document_id).all()
        for version in versions:
            if file_exists(version.file_path):
                try:
                    os.remove(version.file_path)
                except Exception as e:
                    print(f"Warning: Could not delete version file {version.file_path}: {str(e)}")
        
        # Delete the current document file
        if file_exists(document.file_path):
            try:
                os.remove(document.file_path)
            except Exception as e:
                print(f"Warning: Could not delete file {document.file_path}: {str(e)}")
        
        # Delete from database (cascade will delete versions and plagiarism report)
        db.session.delete(document)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Document and all versions deleted successfully'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/supervisor/documents', methods=['GET'])
@jwt_required()
@require_role(['supervisor'])
def get_supervisor_documents():
    """Get all documents from groups supervised by this faculty member"""
    try:
        from models.document import DocumentVersion
        from models.supervision import Supervision
        from models.user import Faculty
        
        user_id = get_jwt_identity()
        
        # Get faculty info
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty not found'}), 404
        
        # Get all groups supervised by this faculty
        supervisions = Supervision.query.filter_by(
            supervisor_id=faculty.faculty_id,
            status='active'
        ).all()
        
        group_ids = [s.group_id for s in supervisions]
        
        if not group_ids:
            return jsonify({
                'success': True,
                'documents': [],
                'count': 0,
                'message': 'No supervised groups found'
            }), 200
        
        # Get all documents from these groups
        documents = Document.query.filter(Document.group_id.in_(group_ids)).order_by(Document.upload_date.desc()).all()
        
        # Include plagiarism reports and version history
        docs_with_reports = []
        for doc in documents:
            doc_dict = doc.to_dict()
            if doc.plagiarism_report:
                doc_dict['plagiarism_report'] = doc.plagiarism_report.to_dict()
            
            # Get version history
            versions = DocumentVersion.query.filter_by(document_id=doc.document_id).order_by(DocumentVersion.version_number.asc()).all()
            doc_dict['versions'] = [v.to_dict() for v in versions]
            
            docs_with_reports.append(doc_dict)
        
        return jsonify({
            'success': True,
            'documents': docs_with_reports,
            'count': len(documents),
            'supervised_groups': len(group_ids)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/coordinator/documents', methods=['GET'])
@jwt_required()
@require_role(['coordinator'])
def get_coordinator_documents():
    """Get all documents from all groups (coordinator access)"""
    try:
        from models.document import DocumentVersion
        
        document_type = request.args.get('type')
        group_id = request.args.get('group_id')
        
        query = Document.query
        
        if document_type:
            query = query.filter_by(document_type=document_type)
        
        if group_id:
            query = query.filter_by(group_id=int(group_id))
        
        documents = query.order_by(Document.upload_date.desc()).all()
        
        # Include plagiarism reports and version history
        docs_with_reports = []
        for doc in documents:
            doc_dict = doc.to_dict()
            if doc.plagiarism_report:
                doc_dict['plagiarism_report'] = doc.plagiarism_report.to_dict()
            
            # Get version history
            versions = DocumentVersion.query.filter_by(document_id=doc.document_id).order_by(DocumentVersion.version_number.asc()).all()
            doc_dict['versions'] = [v.to_dict() for v in versions]
            
            docs_with_reports.append(doc_dict)
        
        return jsonify({
            'success': True,
            'documents': docs_with_reports,
            'count': len(documents)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
