import React, { useState, useEffect } from 'react';
import './AdminPages.css';
import { getCourses, createCourse, updateCourse, deleteCourse as apiDeleteCourse } from '../../services/courseService';

const emptyForm = {
    title: '',
    description: '',
    instructor: '',
    duration: '',
    category: '',
    price: '0',
    thumbnail: '',
    videoUrl: '',
    documentUrl: ''
};

const ManageCourses = () => {
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [globalEnrolledCourseIds, setGlobalEnrolledCourseIds] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedCourseId, setSelectedCourseId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [statusMessage, setStatusMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchCourses = async () => {
        setError('');
        try {
            const data = await getCourses();
            setCourses(data);
        } catch (err) {
            setError(err.message || 'Unable to load courses from backend.');
        }
    };

    useEffect(() => {
        fetchCourses();

        const usersList = JSON.parse(localStorage.getItem('usersList')) || [];
        setStudents(usersList.filter(user => user.role === 'student'));

        const userEnrollments = JSON.parse(localStorage.getItem('userEnrollments')) || {};
        const allEnrolledIds = [];
        Object.values(userEnrollments).forEach(courseList => {
            if (Array.isArray(courseList)) {
                courseList.forEach(c => {
                    if (c && c.id) allEnrolledIds.push(c.id.toString());
                });
            }
        });
        setGlobalEnrolledCourseIds([...new Set(allEnrolledIds)]);
    }, []);

    const handleFieldChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openAddForm = () => {
        setError('');
        setStatusMessage('');
        setShowForm(true);
        setIsEditing(false);
        setSelectedCourseId(null);
        setFormData(emptyForm);
    };

    const openEditForm = (course) => {
        setError('');
        setStatusMessage('');
        setSelectedCourseId(course.id);
        setIsEditing(true);
        setShowForm(true);
        setFormData({
            title: course.title || '',
            description: course.description || course.desc || '',
            instructor: course.instructor || '',
            duration: course.duration || '',
            category: course.category || '',
            price: course.price?.toString() || '0',
            thumbnail: course.thumbnail || '',
            videoUrl: course.videoUrl || '',
            documentUrl: course.documentUrl || ''
        });
    };

    const closeForm = () => {
        setShowForm(false);
        setIsEditing(false);
        setSelectedCourseId(null);
        setFormData(emptyForm);
        setError('');
        setStatusMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setStatusMessage('');
        setLoading(true);

        const payload = {
            ...formData,
            price: parseFloat(formData.price) || 0,
            description: formData.description
        };

        try {
            let updatedCourse;
            if (isEditing && selectedCourseId) {
                updatedCourse = await updateCourse(selectedCourseId, payload);
                setCourses(prev => prev.map(item => item.id === updatedCourse.id ? updatedCourse : item));
                setStatusMessage('Course updated successfully.');
            } else {
                updatedCourse = await createCourse(payload);
                setCourses(prev => [updatedCourse, ...prev]);
                setStatusMessage('Course created successfully.');
            }
            closeForm();
        } catch (err) {
            setError(err.message || 'Unable to save course to database.');
        } finally {
            setLoading(false);
        }
    };

    const removeCourse = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course from the database?')) return;
        setError('');
        setStatusMessage('');
        setLoading(true);

        try {
            await apiDeleteCourse(courseId);
            setCourses(prev => prev.filter(course => course.id !== courseId));
            setStatusMessage('Course deleted successfully.');
        } catch (err) {
            setError(err.message || 'Unable to delete course.');
        } finally {
            setLoading(false);
        }
    };

    const resolveCourseId = (course) => course.id || course._id;

    return (
        <div className="admin-page">
            <div className="page-header">
                <h2>Manage Course Catalog</h2>
                <button className="add-btn" style={{ background: 'var(--accent-cyan)', color: '#000', fontWeight: 'bold' }} onClick={openAddForm}>+ Add New Course</button>
            </div>

            {error && <div className="status-message error">{error}</div>}
            {statusMessage && <div className="status-message success">{statusMessage}</div>}

            {showForm && (
                <form className="admin-form glass-card" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
                    <h3>{isEditing ? 'Edit Course' : 'Add New Course'}</h3>
                    <div className="form-grid">
                        <div className="input-group">
                            <label>Title</label>
                            <input name="title" value={formData.title} onChange={handleFieldChange} placeholder="Course title" required />
                        </div>
                        <div className="input-group">
                            <label>Category</label>
                            <input name="category" value={formData.category} onChange={handleFieldChange} placeholder="Web Development" />
                        </div>
                        <div className="input-group">
                            <label>Instructor</label>
                            <input name="instructor" value={formData.instructor} onChange={handleFieldChange} placeholder="Instructor name" />
                        </div>
                        <div className="input-group">
                            <label>Duration</label>
                            <input name="duration" value={formData.duration} onChange={handleFieldChange} placeholder="10h 30m" />
                        </div>
                        <div className="input-group">
                            <label>Price</label>
                            <input name="price" value={formData.price} onChange={handleFieldChange} type="number" min="0" step="0.01" />
                        </div>
                        <div className="input-group">
                            <label>Thumbnail URL</label>
                            <input name="thumbnail" value={formData.thumbnail} onChange={handleFieldChange} placeholder="https://..." />
                        </div>
                        <div className="input-group full-width">
                            <label>Description</label>
                            <textarea name="description" value={formData.description} onChange={handleFieldChange} placeholder="Course summary and learning outcomes" rows="4" />
                        </div>
                        <div className="input-group">
                            <label>Video URL</label>
                            <input name="videoUrl" value={formData.videoUrl} onChange={handleFieldChange} placeholder="https://..." />
                        </div>
                        <div className="input-group">
                            <label>Document URL</label>
                            <input name="documentUrl" value={formData.documentUrl} onChange={handleFieldChange} placeholder="https://..." />
                        </div>
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="submit-btn admin-btn" disabled={loading}>
                            {isEditing ? 'Save Changes' : 'Create Course'}
                        </button>
                        <button type="button" className="action-btn delete" onClick={closeForm} style={{ marginLeft: '1rem' }}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {courses.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No courses available in catalog.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Course Title</th>
                            <th>Category</th>
                            <th>Duration</th>
                            <th>Instructor</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => {
                            const courseId = resolveCourseId(course).toString();
                            return (
                                <tr key={courseId}>
                                    <td style={{ fontWeight: '600', color: 'var(--accent-cyan)' }}>{course.title}</td>
                                    <td>{course.category || 'General'}</td>
                                    <td>{course.duration || 'TBD'}</td>
                                    <td>{course.instructor || 'N/A'}</td>
                                    <td>
                                        <button className="action-btn edit" onClick={() => openEditForm(course)} style={{ marginRight: '10px' }}>
                                            Edit
                                        </button>
                                        <button className="action-btn delete" onClick={() => removeCourse(courseId)} style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid var(--danger-color)' }}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default ManageCourses;
