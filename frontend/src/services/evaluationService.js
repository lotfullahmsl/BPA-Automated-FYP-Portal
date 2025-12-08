/**
 * Evaluation Service
 * Phase 2: Proposal Evaluation Integration
 * 
 * Handles all evaluation-related API calls for panel members/supervisors
 */

import api from './api';

const evaluationService = {
    /**
     * Get proposals assigned to current faculty member for evaluation
     * @returns {Promise} API response with assigned proposals
     */
    getMyAssignments: async () => {
        return await api.get('/evaluations/my-assignments');
    },

    /**
     * Submit evaluation scores for a proposal
     * @param {number} evaluationId - Evaluation ID
     * @param {Object} scores - Evaluation scores and comments
     * @returns {Promise} API response
     */
    submitEvaluation: async (evaluationId, scores) => {
        return await api.post(`/evaluations/${evaluationId}/submit`, scores);
    },

    /**
     * Get evaluation details
     * @param {number} evaluationId - Evaluation ID
     * @returns {Promise} API response with evaluation details
     */
    getEvaluation: async (evaluationId) => {
        return await api.get(`/evaluations/${evaluationId}`);
    },

    /**
     * Get all evaluations for a specific proposal
     * @param {number} proposalId - Proposal ID
     * @returns {Promise} API response with all evaluations
     */
    getProposalEvaluations: async (proposalId) => {
        return await api.get(`/evaluations/proposal/${proposalId}`);
    },

    /**
     * Download proposal document
     * @param {number} documentId - Document ID
     * @returns {Promise} File blob
     */
    downloadProposalDocument: async (documentId) => {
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
    }
};

export default evaluationService;
