import axios from 'axios';

const API_URL = 'https://localhost:yourport/api/Tasks'; // Replace with your actual port

export const downloadProjectReport = async (projectId) => {
    const token = localStorage.getItem('token'); // Or wherever you store your JWT

    try {
        const response = await axios.get(`${API_URL}/project/${projectId}/report`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            responseType: 'blob', // Important: This tells axios to handle binary data
        });

        // Create a URL for the PDF blob
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Project_${projectId}_Report.pdf`);
        
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Report Download Error:", error);
        throw error;
    }
};