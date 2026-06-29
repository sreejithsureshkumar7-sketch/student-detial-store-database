import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { GraduationCap, Lock, UserPlus } from 'lucide-react';
import { User } from '../App';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface LoginFormData {
  name: string;
  role: 'teacher' | 'cr';
  password: string;
}

interface LoginPageProps {
  onLogin: (user: User) => void;
  onStudentRegister: () => void;
  onStaffSetup: () => void;
}

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-c9a813ed`;

export function LoginPage({ onLogin, onStudentRegister, onStaffSetup }: LoginPageProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Login failed');
        return;
      }

      if (result.success && result.user) {
        onLogin(result.user);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-white rounded-full mb-4">
            <GraduationCap className="w-12 h-12 text-blue-900" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Madha Arts and Science College
          </h1>
          <p className="text-blue-200">Computer Science & Computer Application</p>
          <p className="text-blue-100 text-sm mt-2">Student Management System</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8 mb-4">
          <div className="flex items-center justify-center mb-6">
            <Lock className="w-6 h-6 text-gray-600 mr-2" />
            <h2 className="text-2xl font-semibold text-gray-900">Staff Login</h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Name *
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your name"
                disabled={loading}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role *
              </label>
              <select
                {...register('role', { required: 'Role is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              >
                <option value="">Select your role</option>
                <option value="teacher">Teacher</option>
                <option value="cr">Class Representative (CR)</option>
              </select>
              {errors.role && (
                <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
                disabled={loading}
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white py-2.5 px-4 rounded-md hover:bg-blue-800 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login to System'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-md">
            <p className="text-sm text-amber-900 font-medium mb-1">⚠️ First Time Setup Required:</p>
            <p className="text-sm text-amber-700">
              Staff accounts need to be created first. Contact the system administrator to register teacher/CR accounts.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="text-center">
            <UserPlus className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">New Student?</h3>
            <p className="text-sm text-gray-600 mb-4">Register yourself by filling your details</p>
            <button
              onClick={onStudentRegister}
              className="w-full bg-green-600 text-white py-2.5 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
            >
              Student Self Registration
            </button>
          </div>
        </div>

        <button
          onClick={onStaffSetup}
          className="w-full mt-4 bg-amber-600 text-white py-2 px-4 rounded-md hover:bg-amber-700 transition-colors text-sm font-medium"
        >
          🔧 Staff Setup (First Time Only)
        </button>

        <p className="text-center text-blue-100 text-sm mt-6">
          Staff: Login above | Students: Use self registration
        </p>
      </div>
    </div>
  );
}
