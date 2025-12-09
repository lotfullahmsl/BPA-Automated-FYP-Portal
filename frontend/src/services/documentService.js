import axios from 'axios';

const API_URL = 'http://localhost:5000/api/documents';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const documentService = {
    // Upload document
    uploadDocument: async (file, documentType, groupId) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('document_type', documentType);
            formData.append('group_id', groupId);

            const response = await axios.post(
                `${API_URL}/upload`,
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Upload document error:', error);
            throw error;
        }
    },

    // Get group documents
    getGroupDocuments: async (groupId, documentType = null) => {
        try {
            let url = `${API_URL}/group/${groupId}`;
            if (documentType) {
                url += `?type=${documentType}`;
            }

            const response = await axios.get(url, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get group documents error:', error);
            throw error;
        }
    },

    // Get document info
    getDocumentInfo: async (documentId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${documentId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get document info error:', error);
            throw error;
        }
    },

    // Download document
    downloadDocument: async (documentId, fileName) => {
        try {
            const response = await axios.get(
                `${API_URL}/${documentId}/download`,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    responseType: 'blob'
                }
            );

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            return { success: true };
        } catch (error) {
            console.error('Download document error:', error);
            throw error;
        }
    },

    // Delete document
    deleteDocument: async (documentId) => {
        try {
            const response = await axios.delete(
                `${API_URL}/${documentId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Delete document error:', error);
            throw error;
        }
    },

    // Get document versions
    getDocumentVersions: async (documentId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${documentId}/versions`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get document versions error:', error);
            throw error;
        }
    },

    // Download specific version
    downloadDocumentVersion: async (versionId, fileName) => {
        try {
            const response = await axios.get(
                `${API_URL}/version/${versionId}/download`,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    responseType: 'blob'
                }
            );

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            return { success: true };
        } catch (error) {
            console.error('Download version error:', error);
            throw error;
        }
    },

    // Get supervisor documents (all documents from supervised groups)
    getSupervisorDocuments: async () => {
        try {
            const response = await axios.get(
                `${API_URL}/supervisor/documents`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get supervisor documents error:', error);
            throw error;
        }
    },

    // Get coordinator documents (all documents from all groups)
    getCoordinatorDocuments: async (documentType = null, groupId = null) => {
        try {
            let url = `${API_URL}/coordinator/documents`;
            const params = [];
            if (documentType) params.push(`type=${documentType}`);
            if (groupId) params.push(`group_id=${groupId}`);
            if (params.length > 0) url += `?${params.join('&')}`;

            const response = await axios.get(url, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get coordinator documents error:', error);
            throw error;
        }
    }
};

export default documentService;
