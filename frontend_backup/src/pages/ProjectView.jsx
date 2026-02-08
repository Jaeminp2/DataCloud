import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Settings, Save } from 'lucide-react';
import { getProject, getRecords, createRecord, updateProjectAttributes } from '../api';

export default function ProjectView() {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isAttrModalOpen, setIsAttrModalOpen] = useState(false);
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

    // Form states
    const [newAttr, setNewAttr] = useState({ name: '', type: 'text' });
    const [newRecordData, setNewRecordData] = useState({});

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [projRes, recRes] = await Promise.all([
                getProject(id),
                getRecords(id)
            ]);
            setProject(projRes.data);
            setRecords(recRes.data);
        } catch (error) {
            console.error("Failed to fetch project data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddAttribute = async (e) => {
        e.preventDefault();
        if (!project) return;

        const updatedAttributes = [...project.attributes, newAttr];
        try {
            // Optimistic update
            const prevProject = { ...project };
            setProject({ ...project, attributes: updatedAttributes });

            await updateProjectAttributes(id, updatedAttributes);
            setNewAttr({ name: '', type: 'text' });
            // Keep modal open for adding more? or close? User preference. Let's keep open for batch add.
            // But maybe safer to close or clear.
        } catch (error) {
            console.error("Failed to update attributes", error);
            fetchData(); // Revert
        }
    };

    const handleAddRecord = async (e) => {
        e.preventDefault();
        try {
            await createRecord(id, { data: newRecordData });
            setIsRecordModalOpen(false);
            setNewRecordData({});
            const recRes = await getRecords(id);
            setRecords(recRes.data);
        } catch (error) {
            console.error("Failed to create record", error);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
    if (!project) return <div className="p-8">Project not found</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto h-screen flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
                        <ArrowLeft size={24} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                        <p className="text-gray-500 text-sm">{project.description}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsAttrModalOpen(true)}
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Settings size={18} />
                        Configure Schema
                    </button>
                    <button
                        onClick={() => setIsRecordModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={18} />
                        Add Record
                    </button>
                </div>
            </div>

            {/* Data Table */}
            <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">
                                    ID
                                </th>
                                {project.attributes.map((attr, idx) => (
                                    <th key={idx} className="px-6 py-3 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        {attr.name}
                                        <span className="ml-1 text-gray-400 font-normal lowercase">({attr.type})</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={project.attributes.length + 1} className="px-6 py-12 text-center text-gray-400">
                                        No records found. Add some data!
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm text-gray-500">{record.id}</td>
                                        {project.attributes.map((attr, idx) => (
                                            <td key={idx} className="px-6 py-4 text-sm text-gray-900 border-l border-transparent hover:border-gray-200">
                                                {record.data[attr.name]?.toString() || '-'}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Attribute Modal */}
            {isAttrModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
                        <h2 className="text-xl font-bold mb-4">Configure Schema</h2>
                        <div className="mb-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Current Attributes</h3>
                            <div className="flex flex-wrap gap-2">
                                {project.attributes.map((attr, i) => (
                                    <span key={i} className="px-2 py-1 bg-gray-100 rounded text-sm border border-gray-200">
                                        {attr.name} <span className="text-gray-500 text-xs">({attr.type})</span>
                                    </span>
                                ))}
                                {project.attributes.length === 0 && <span className="text-sm text-gray-400">No attributes defined.</span>}
                            </div>
                        </div>

                        <form onSubmit={handleAddAttribute} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                            <h3 className="text-sm font-medium text-gray-900 mb-3">Add New Attribute</h3>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <input
                                    type="text"
                                    placeholder="Attribute Name (e.g. Age)"
                                    value={newAttr.name}
                                    onChange={(e) => setNewAttr({ ...newAttr, name: e.target.value })}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                                <select
                                    value={newAttr.type}
                                    onChange={(e) => setNewAttr({ ...newAttr, type: e.target.value })}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="text">Text</option>
                                    <option value="number">Number</option>
                                    <option value="date">Date</option>
                                    <option value="boolean">Boolean</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                                Add Attribute
                            </button>
                        </form>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setIsAttrModalOpen(false)}
                                className="px-4 py-2 text-gray-600 hover:text-gray-900"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Record Modal */}
            {isRecordModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
                        <h2 className="text-xl font-bold mb-4">Add New Record</h2>
                        <form onSubmit={handleAddRecord} className="space-y-4">
                            {project.attributes.length === 0 ? (
                                <p className="text-yellow-600 bg-yellow-50 p-3 rounded-lg text-sm">
                                    Please configure schema attributes first!
                                </p>
                            ) : (
                                project.attributes.map((attr, idx) => (
                                    <div key={idx}>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {attr.name} ({attr.type})
                                        </label>
                                        <input
                                            type={attr.type === 'number' ? 'number' : attr.type === 'date' ? 'date' : 'text'}
                                            value={newRecordData[attr.name] || ''}
                                            onChange={(e) => setNewRecordData({ ...newRecordData, [attr.name]: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                ))
                            )}
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsRecordModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-900"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={project.attributes.length === 0}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Save Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
