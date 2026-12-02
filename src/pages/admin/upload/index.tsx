'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';

interface ParsedUser {
  email: string;
  name: string;
}

export default function BulkUploadUsersPage() {
  const [users, setUsers] = useState<ParsedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<{
    success: string[];
    failed: { email: string; reason: string }[];
  } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setReport(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      const binaryStr = event.target?.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      
      // Convert sheet to JSON
      const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(sheet);

      // Normalize keys to handle 'Email'/'email' and 'Name'/'name'
      const formattedUsers: ParsedUser[] = rawData
        .map((row) => {
          const emailKey = Object.keys(row).find((k) => k.toLowerCase().includes('email'));
          const nameKey = Object.keys(row).find((k) => k.toLowerCase().includes('name'));

          return {
            email: emailKey ? String(row[emailKey]).trim() : '',
            name: nameKey ? String(row[nameKey]).trim() : '',
          };
        })
        .filter((u) => u.email !== '');

      setUsers(formattedUsers);
    };

    reader.readAsBinaryString(file);
  };

  const handleUploadSubmit = async () => {
    if (users.length === 0) return;
    setLoading(true);

    try {
      const response = await fetch('/api/bulk-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');

      setReport(data);
      setUsers([]); // Clear preview after upload
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Bulk User Upload</h1>
      <p className="text-sm text-gray-600">
        Upload an Excel file (<code>.xlsx</code> or <code>.xls</code>) containing <strong>Name</strong> and <strong>Email</strong> columns. 
        Users will be created as active with the default password <code>123123123</code>.
      </p>

      {/* File Input */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <input
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>

      {/* Preview Table */}
      {users.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Preview ({users.length} users found)</h2>
            <button
              onClick={handleUploadSubmit}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating Users...' : 'Create Users in Supabase'}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto border rounded">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Name</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((u, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2">{u.name || '-'}</td>
                    <td className="px-4 py-2">{u.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results Report */}
      {report && (
        <div className="p-4 border rounded bg-gray-50 space-y-3">
          <h3 className="font-semibold text-lg">Upload Summary</h3>
          <p className="text-green-600 font-medium">
            Successfully created: {report.success.length} users
          </p>
          
          {report.failed.length > 0 && (
            <div>
              <p className="text-red-600 font-medium">
                Failed: {report.failed.length} users
              </p>
              <ul className="list-disc pl-5 text-sm text-red-500 mt-1">
                {report.failed.map((f, idx) => (
                  <li key={idx}>
                    <strong>{f.email}</strong>: {f.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}