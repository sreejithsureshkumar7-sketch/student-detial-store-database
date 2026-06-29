import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UserCog, ArrowLeft } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface StaffFormData {
  name: string;
  role: 'teacher' | 'cr';
  password: string;
  department: string;
}

interface StaffSetupProps {
  onBack?: () => void;
}

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-c9a813ed`;

export function StaffSetup({ onBack }: StaffSetupProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<StaffFormData>();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [registeredStaff, setRegisteredStaff] = useState<Array<{ name: string, role: string }>>([]);

  const onSubmit = async (data: StaffFormData) => {
    try {
      setLoading(true);
      setMessage(null);

      const response = await fetch(`${API_BASE}/register-staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setMessage({
          type: 'success',
          text: `✅ ${data.name} has been registered as ${data.role.toUpperCase()} in ${data.department}!`
        });
        setRegisteredStaff([...registeredStaff, { name: data.name, role: data.role }]);
        reset();
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Registration failed'
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Network error: ${error.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-blue-200 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Login
          </button>
        )}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-white rounded-full mb-4">
            <UserCog className="w-12 h-12 text-blue-900" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Staff Registration Setup
          </h1>
          <p className="text-blue-200">Madha Arts and Science College</p>
          <p className="text-blue-100 text-sm mt-2">Register teachers and CRs for CS & CA Departments</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          {message && (
            <div className={`mb-6 p-4 rounded-md ${
              message.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Staff Name *
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter full name"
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
                <option value="">Select role</option>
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
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 4, message: 'Password must be at least 4 characters' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Create a password"
                disabled={loading}
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department *
              </label>
              <select
                {...register('department', { required: 'Department is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              >
                <option value="">Select department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Computer Application">Computer Application</option>
              </select>
              {errors.department && (
                <p className="text-red-500 text-sm mt-1">{errors.department.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white py-2.5 px-4 rounded-md hover:bg-blue-800 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Registering...' : 'Register Staff Member'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-900 font-medium mb-2">📝 Instructions:</p>
            <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
              <li>Fill in the staff member's details above</li>
              <li>Click "Register Staff Member"</li>
              <li>Staff can then login with their name and password</li>
              <li>Use the exact name when logging in</li>
            </ol>
          </div>

          {registeredStaff.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold text-gray-900 mb-4">✅ Registered Staff ({registeredStaff.length})</h3>
              <div className="space-y-2">
                {registeredStaff.map((staff, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                    <span className="text-gray-900">{staff.name}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                      staff.role === 'teacher'
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-green-100 text-green-900'
                    }`}>
                      {staff.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-blue-100 text-sm mt-6">
          After registration, staff can login from the main application
        </p>
      </div>
    </div>
  );
}
