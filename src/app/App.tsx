import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { StudentRegistration } from './components/StudentRegistration';
import { StudentForm } from './components/StudentForm';
import { StudentTable } from './components/StudentTable';
import { StaffSetup } from './components/StaffSetup';
import { projectId, publicAnonKey } from '/utils/supabase/info';

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  department: string;
  year: string;
  section: string;
  rollNumber: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
}

export interface User {
  name: string;
  role: 'teacher' | 'cr' | 'student';
  department: string;
}

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-c9a813ed`;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [viewMode, setViewMode] = useState<'login' | 'student-register' | 'staff-setup'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && user.role !== 'student') {
      fetchStudents();
    }
  }, [user]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/students`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }

      const data = await response.json();
      setStudents(data.students || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setViewMode('login');
  };

  const handleAddStudent = async (student: Omit<Student, 'id'>) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(student)
      });

      if (!response.ok) {
        throw new Error('Failed to add student');
      }

      await fetchStudents();
    } catch (err) {
      console.error('Error adding student:', err);
      alert('Failed to add student. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/students/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete student');
      }

      await fetchStudents();
    } catch (err) {
      console.error('Error deleting student:', err);
      alert('Failed to delete student. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSelfRegister = async (student: Omit<Student, 'id'>) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(student)
      });

      if (!response.ok) {
        throw new Error('Failed to register');
      }

      setUser({
        name: `${student.firstName} ${student.lastName}`,
        role: 'student',
        department: 'Computer Science'
      });
    } catch (err) {
      console.error('Error registering student:', err);
      alert('Failed to register. Please try again.');
      setLoading(false);
    }
  };

  if (!user) {
    if (viewMode === 'staff-setup') {
      return <StaffSetup onBack={() => setViewMode('login')} />;
    }
    if (viewMode === 'student-register') {
      return (
        <StudentRegistration
          onSubmit={handleStudentSelfRegister}
          onBack={() => setViewMode('login')}
          loading={loading}
        />
      );
    }
    return (
      <LoginPage
        onLogin={handleLogin}
        onStudentRegister={() => setViewMode('student-register')}
        onStaffSetup={() => setViewMode('staff-setup')}
      />
    );
  }

  if (user.role === 'student') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-blue-900 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Madha Arts and Science College</h1>
                <p className="text-blue-200 mt-1">{user.department ? `Department of ${user.department}` : 'All Departments'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-200">Logged in as</p>
                <p className="font-semibold">{user.name}</p>
                <button
                  onClick={handleLogout}
                  className="mt-2 text-sm bg-blue-800 hover:bg-blue-700 px-4 py-1 rounded transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
            <div className="text-green-600 text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
            <p className="text-gray-600 mb-4">
              Welcome {user.name}! Your registration has been submitted successfully.
            </p>
            <p className="text-sm text-gray-500">
              Your details have been recorded. Please contact your class teacher for further information.
            </p>
            <button
              onClick={handleLogout}
              className="mt-6 bg-blue-900 text-white px-6 py-2 rounded-md hover:bg-blue-800 transition-colors"
            >
              Go Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Madha Arts and Science College</h1>
              <p className="text-blue-200 mt-1">Department of Computer Science</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-200">Logged in as</p>
              <p className="font-semibold">{user.name} ({user.role.toUpperCase()})</p>
              <button
                onClick={handleLogout}
                className="mt-2 text-sm bg-blue-800 hover:bg-blue-700 px-4 py-1 rounded transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Student Management System</h2>
          <p className="text-gray-600">{user.department ? `Manage ${user.department} Department student records` : 'Manage all department student records'}</p>
        </div>

        {loading && (
          <div className="mb-4 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md">
            Loading...
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {user.role === 'teacher' && (
            <div>
              <StudentForm onSubmit={handleAddStudent} loading={loading} />
            </div>
          )}

          <div className={user.role === 'teacher' ? '' : 'lg:col-span-2'}>
            <StudentTable students={students} onDelete={handleDeleteStudent} userRole={user.role} />
          </div>
        </div>
      </div>
    </div>
  );
}
