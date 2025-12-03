"""
File handling utilities for FYP Management System
Phase 1: File upload, validation, checksum calculation

User Flow: Ahmed uploads "AI_Disease_Diagnosis.pdf" (8.5 MB)
"""
import os
import hashlib
from werkzeug.utils import secure_filename
from flask import current_app
import time

ALLOWED_EXTENSIONS = {'pdf'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


def allowed_file(filename):
    """
    Check if file extension is allowed
    
    Args:
        filename (str): Name of the file
    
    Returns:
        bool: True if allowed, False otherwise
    """
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def calculate_checksum(file_path):
    """
    Calculate MD5 checksum of file
    
    Args:
        file_path (str): Path to file
    
    Returns:
        str: MD5 hash of file
    
    User Flow: Calculate checksum to verify file integrity
    """
    md5_hash = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            md5_hash.update(chunk)
    return md5_hash.hexdigest()


def handle_file_upload(file, document_type, group_id, uploaded_by):
    """
    Handle file upload with validation
    
    Args:
        file: FileStorage object from request
        document_type (str): Type of document (proposal, srs, thesis)
        group_id (int): Group ID
        uploaded_by (int): User ID who uploaded
    
    Returns:
        tuple: (document_id, error_message) or (None, error_message)
    
    User Flow:
        - Ahmed uploads PDF
        - Validate: PDF ✓, Size ✓
        - Save to: /uploads/documents/GRP-2025-001/
        - Calculate checksum
    """
    # Validate file type
    if not file or file.filename == '':
        return None, "No file provided"
    
    if not allowed_file(file.filename):
        return None, "Only PDF files are allowed"
    
    # Validate file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_FILE_SIZE:
        return None, f"File size exceeds {MAX_FILE_SIZE / (1024*1024):.0f}MB limit"
    
    if file_size == 0:
        return None, "File is empty"
    
    # Generate unique filename
    timestamp = int(time.time())
    original_filename = secure_filename(file.filename)
    filename = f"{document_type}_{group_id}_{timestamp}.pdf"
    
    # Create directory if not exists
    upload_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'documents', str(group_id))
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save file
    file_path = os.path.join(upload_dir, filename)
    file.save(file_path)
    
    # Calculate checksum
    checksum = calculate_checksum(file_path)
    
    return {
        'file_name': filename,
        'file_path': file_path,
        'file_size': file_size,
        'file_checksum': checksum,
        'original_filename': original_filename
    }, None


def get_file_path(group_id, filename):
    """
    Get full file path
    
    Args:
        group_id (int): Group ID
        filename (str): File name
    
    Returns:
        str: Full file path
    """
    return os.path.join(current_app.config['UPLOAD_FOLDER'], 'documents', str(group_id), filename)


def file_exists(file_path):
    """
    Check if file exists
    
    Args:
        file_path (str): Path to file
    
    Returns:
        bool: True if exists, False otherwise
    """
    return os.path.exists(file_path) and os.path.isfile(file_path)
