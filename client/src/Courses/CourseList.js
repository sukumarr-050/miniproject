import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Courses.css";
import { MOCK_COURSES } from "../data/courses";
import { getCourses } from "../services/courseService";

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const backendCourses = await getCourses();
        setCourses(backendCourses);
      } catch (err) {
        let saved = JSON.parse(localStorage.getItem('systemCourses'));
        if (!saved) {
          saved = MOCK_COURSES;
        } else {
          const savedIds = saved.map(c => c.id);
          const newMocks = MOCK_COURSES.filter(c => !savedIds.includes(c.id));
          if (newMocks.length > 0) {
            saved = [...saved, ...newMocks];
            localStorage.setItem('systemCourses', JSON.stringify(saved));
          }
        }
        setCourses(saved);
      }
    };

    loadCourses();

    const userStr = localStorage.getItem('user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    setCurrentUser(userObj);

    if (userObj && userObj.email) {
       const userStorage = JSON.parse(localStorage.getItem("userEnrollments")) || {};
       const raw = userStorage[userObj.email];
       const myEnrolled = Array.isArray(raw) ? raw : [];
       setEnrolled(myEnrolled);
    }
  }, []);


  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    setCurrentUser(userObj);

    if (userObj && userObj.email) {
       const userStorage = JSON.parse(localStorage.getItem("userEnrollments")) || {};
       const raw = userStorage[userObj.email];
       const myEnrolled = Array.isArray(raw) ? raw : [];
       setEnrolled(myEnrolled);
    }
  }, []);

  const handleEnroll = (course) => {
    if (!currentUser) return;
    
    const userStorage = JSON.parse(localStorage.getItem("userEnrollments")) || {};
    const raw = userStorage[currentUser.email];
    let myEnrolled = Array.isArray(raw) ? raw : [];
    
    const isEnrolled = myEnrolled.find((c) => c && c.id === course.id);

    if (isEnrolled) {
      navigate(`/student/course/${course.id}`);
      return;
    }

    myEnrolled.push(course);
    userStorage[currentUser.email] = myEnrolled;
    localStorage.setItem("userEnrollments", JSON.stringify(userStorage));
    
    setEnrolled(myEnrolled);
    
    notify(`Success! You just enrolled in ${course.title} 🎉`);
    navigate(`/student/course/${course.id}`);
  };

  const notify = (msg) => {
    const prevNotifs = JSON.parse(localStorage.getItem("notifications")) || [];
    const newNotif = { id: Date.now(), msg };
    const updatedNotifs = [newNotif, ...prevNotifs];
    localStorage.setItem("notifications", JSON.stringify(updatedNotifs));
    
    window.dispatchEvent(new Event("updateNotifications"));
  };

  return (
    <div className="courses-page">
      <div className="courses-header">
        <h2>Explore Courses</h2>
        <p>Level up your skills with our premium catalog.</p>
      </div>

      <div className="courses-grid">
        {courses.map((course) => {
          const isEnrolled = Array.isArray(enrolled) && enrolled.find((c) => c && c.id === course.id);
          return (
            <div key={course.id} className="course-card glass-card">
              <div className="course-image-placeholder">
                 <span className="course-category">{course.category}</span>
              </div>
              <div className="course-content">
                <h3>{course.title}</h3>
                <p>{course.desc}</p>
                <div className="course-meta">
                  <span>⏱ {course.duration}</span>
                </div>
                <button 
                  className={`enroll-btn ${isEnrolled ? "enrolled" : ""}`}
                  onClick={() => handleEnroll(course)}
                >
                  {isEnrolled ? "Continue Learning" : "Enroll Now"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CourseList;