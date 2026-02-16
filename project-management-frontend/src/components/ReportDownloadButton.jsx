import React, { useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react'; // You already have lucide-react in node_modules
import { downloadProjectReport } from '../Services/ReportService';
import Swal from 'sweetalert2'; // You have sweetalert2 in node_modules

const ReportDownloadButton = ({ projectId }) => {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            await downloadProjectReport(projectId);
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Report downloaded successfully!',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Download Failed',
                text: 'Could not generate report. Ensure the backend is running.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <button 
            onClick={handleDownload}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <FileDown size={18} />}
            {loading ? 'Generating...' : 'Download Report'}
        </button>
    );
};

export default ReportDownloadButton;