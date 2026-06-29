import { Trash2, Filter } from 'lucide-react';
import { useState } from 'react';
import { Student } from '../App';

interface StudentTableProps {
  students: Student[];
  onDelete: (id: string) => void;
  userRole: 'teacher' | 'cr';
}

export function StudentTable({ students, onDelete, userRole }: StudentTableProps) {
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterSection, setFilterSection] = useState<string>('all');

  const filteredStudents = students.filter(student => {
    if (filterDepartment !== 'all' && student.department !== filterDepartment) return false;
    if (filterYear !== 'all' && student.year !== filterYear) return false;
    if (filterSection !== 'all' && student.section !== filterSection) return false;
    return true;
  });

  if (students.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6 text-gray-900">Student Records</h2>
        <div className="text-center py-12">
          <p className="text-gray-500">No students registered yet.</p>
          <p className="text-gray-400 text-sm mt-2">Add a student using the form to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Student Records</h2>
        <span className="bg-blue-100 text-blue-900 px-3 py-1 rounded-full text-sm font-medium">
          {filteredStudents.length} {filteredStudents.length === 1 ? 'Student' : 'Students'}
        </span>
      </div>

      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center mb-3">
          <Filter className="w-4 h-4 text-gray-600 mr-2" />
          <h3 className="font-medium text-gray-700">Filter Students</h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Department</label>
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments</option>
              <option value="Computer Science">CS</option>
              <option value="Computer Application">CA</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Year</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Years</option>
              <option value="I">I Year</option>
              <option value="II">II Year</option>
              <option value="III">III Year</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Section</label>
            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="space-y-4">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">
                      {student.firstName} {student.lastName}
                    </h3>
                    <span className="bg-purple-100 text-purple-900 px-2 py-1 rounded text-xs font-medium">
                      {student.department === 'Computer Science' ? 'CS' : 'CA'}
                    </span>
                    <span className="bg-blue-100 text-blue-900 px-2 py-1 rounded text-xs font-medium">
                      {student.year}-{student.section}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Roll No:</span>{' '}
                      <span className="text-gray-900 font-medium">{student.rollNumber}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Email:</span>{' '}
                      <span className="text-gray-900">{student.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Phone:</span>{' '}
                      <span className="text-gray-900">{student.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">DOB:</span>{' '}
                      <span className="text-gray-900">
                        {new Date(student.dateOfBirth).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Address:</span>{' '}
                      <span className="text-gray-900">{student.address}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Guardian:</span>{' '}
                      <span className="text-gray-900">{student.guardianName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Guardian Phone:</span>{' '}
                      <span className="text-gray-900">{student.guardianPhone}</span>
                    </div>
                  </div>
                </div>
                {userRole === 'teacher' && (
                  <button
                    onClick={() => onDelete(student.id)}
                    className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    aria-label="Delete student"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {userRole === 'cr' && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
          <p className="text-sm text-amber-800">
            <strong>CR Access:</strong> You can view student records but cannot delete them. Contact your teacher for modifications.
          </p>
        </div>
      )}
    </div>
  );
}
