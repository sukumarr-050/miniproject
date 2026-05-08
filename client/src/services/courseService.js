const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const normalizeCourse = (course) => ({
  ...course,
  id: course.id || (course._id && typeof course._id.toString === 'function' ? course._id.toString() : course._id),
});

export const getCourses = async () => {
  const res = await fetch(`${API_URL}/api/courses`);
  if (!res.ok) {
    throw new Error('Unable to load courses from server');
  }
  const data = await res.json();
  return data.map(normalizeCourse);
};

export const getCourseById = async (courseId) => {
  const res = await fetch(`${API_URL}/api/courses/${courseId}`);
  if (!res.ok) {
    throw new Error('Course not found');
  }
  const data = await res.json();
  return normalizeCourse(data);
};

export const createCourse = async (courseData) => {
  const res = await fetch(`${API_URL}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(courseData),
  });
  if (!res.ok) {
    throw new Error('Unable to create course');
  }
  const data = await res.json();
  return normalizeCourse(data);
};

export const updateCourse = async (courseId, courseData) => {
  const res = await fetch(`${API_URL}/api/courses/${courseId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(courseData),
  });
  if (!res.ok) {
    throw new Error('Unable to update course');
  }
  const data = await res.json();
  return normalizeCourse(data);
};

export const deleteCourse = async (courseId) => {
  const res = await fetch(`${API_URL}/api/courses/${courseId}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error('Unable to delete course');
  }
  return await res.json();
};