"""
Notification routes for FYP Management System
All Phases: In-app notifications

User Flow: Users receive and view notifications
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db
from models.notification import Notification
from datetime import datetime

bp = Blueprint('notifications', __name__)


@bp.route('/my-notifications', methods=['GET'])
def get_my_notifications():
    """
    Get current user's notifications
    
    Query params:
    - unread_only: true/false (default: false)
    - limit: number of notifications (default: 20)
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get query parameters
        unread_only = request.args.get('unread_only', 'false').lower() == 'true'
        limit = int(request.args.get('limit', 20))
        
        # Build query
        query = Notification.query.filter_by(user_id=user_id)
        
        if unread_only:
            query = query.filter_by(is_read=False)
        
        # Filter out expired notifications
        query = query.filter(
            (Notification.expires_at.is_(None)) | 
            (Notification.expires_at > datetime.utcnow())
        )
        
        # Order by priority and created_at
        notifications = query.order_by(
            Notification.is_read.asc(),
            Notification.priority.desc(),
            Notification.created_at.desc()
        ).limit(limit).all()
        
        # Get unread count
        unread_count = Notification.query.filter_by(
            user_id=user_id,
            is_read=False
        ).filter(
            (Notification.expires_at.is_(None)) | 
            (Notification.expires_at > datetime.utcnow())
        ).count()
        
        return jsonify({
            'success': True,
            'notifications': [n.to_dict() for n in notifications],
            'unread_count': unread_count,
            'total_count': len(notifications)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:notification_id>/mark-read', methods=['POST'])
def mark_notification_read(notification_id):
    """
    Mark notification as read
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get notification
        notification = Notification.query.get(notification_id)
        
        if not notification:
            return jsonify({'success': False, 'error': 'Notification not found'}), 404
        
        # Verify ownership
        if notification.user_id != user_id:
            return jsonify({'success': False, 'error': 'Access denied'}), 403
        
        # Mark as read
        notification.mark_as_read()
        
        return jsonify({
            'success': True,
            'message': 'Notification marked as read'
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/mark-all-read', methods=['POST'])
def mark_all_read():
    """
    Mark all notifications as read for current user
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get all unread notifications
        notifications = Notification.query.filter_by(
            user_id=user_id,
            is_read=False
        ).all()
        
        # Mark all as read
        for notification in notifications:
            notification.is_read = True
            notification.read_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{len(notifications)} notifications marked as read'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:notification_id>', methods=['DELETE'])
def delete_notification(notification_id):
    """
    Delete notification
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get notification
        notification = Notification.query.get(notification_id)
        
        if not notification:
            return jsonify({'success': False, 'error': 'Notification not found'}), 404
        
        # Verify ownership
        if notification.user_id != user_id:
            return jsonify({'success': False, 'error': 'Access denied'}), 403
        
        # Delete notification
        db.session.delete(notification)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Notification deleted'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
