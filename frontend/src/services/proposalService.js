/**
 * Proposal Service
 * Phase 1: Proposal Submission Integration
 * 
 * Handles all proposal-related API calls:
 * - Create/update proposal drafts
 * - Submit proposals
 * - Get proposal by group
 * - Upload documents
 * - Check plagiarism
 */

import api from './api';

const proposalService = {
    /**
     * Create or update proposal (draft or submit)
     * @param {Object} proposalData - Proposal information
     * @param {string} status - 'draft' or 'submitted'
     * @returns {Promise} API response
     */
    saveProposal: async (proposalData, status = 'draft') => {
        return await api.post('/proposals', {
            ...proposalData,
            status
        });
    },

    /**
     * Get proposal by group ID
     * @param {number} groupId - Student group ID
     * @returns {Promise} API response with proposal data
     */
    getGroupProposal: async (groupId) => {
        return await api.get(`/proposals/group/${groupId}`);
    },

    /**
     * Get proposal by ID
     * @param {number} proposalId - Proposal ID
     * @returns {Promise} API response with proposal data
     */
    getProposal: async (proposalId) => {
        return await api.get(`/proposals/${proposalId}`);
    },

    /**
     * Upload document (PDF)
     * @param {File} file - PDF file
     * @param {string} documentType - Type of document (proposal, srs, thesis, etc.)
     * @param {number} groupId - Student group ID
     * @returns {Promise} API response with document info
     */
    uploadDocument: async (file, documentType, groupId) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('document_type', documentType);
        formData.append('group_id', groupId);

        // Use axios directly for file upload with different headers
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/documents/upload', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Upload failed');
        }

        return await response.json();
    },

    /**
     * Get documents for a group
     * @param {number} groupId - Student group ID
     * @param {string} type - Optional document type filter
     * @returns {Promise} API response with documents list
     */
    getGroupDocuments: async (groupId, type = null) => {
        const url = type
            ? `/documents/group/${groupId}?type=${type}`
            : `/documents/group/${groupId}`;
        return await api.get(url);
    },

    /**
     * Download document
     * @param {number} documentId - Document ID
     * @returns {Promise} File blob
     */
    downloadDocument: async (documentId) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/documents/${documentId}/download`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Download failed');
        }

        return await response.blob();
    },

    /**
     * Get document info including plagiarism report
     * @param {number} documentId - Document ID
     * @returns {Promise} API response with document and plagiarism info
     */
    getDocumentInfo: async (documentId) => {
        return await api.get(`/documents/${documentId}`);
    }
};

export default proposalService;
