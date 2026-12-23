"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import { supabase } from "../../../lib/supabaseClient";

interface ParsedUser {
  email: string;
  name: string;
  phone: string | null;
  active: boolean;
  role: string;
  address: string | null;
  notes: string | null;
  date_of_birth: string | null;
  photo: string | null;
  province: string | null;
  diocese: string | null;
  visa_number: string | null;
  visa_category: string | null;
  visa_expiry_date: string | null;
  passport_number: string | null;
  car_plate: string | null;
  secondary: string | null;
  has_car: boolean | null;
}

const normalizeHeader = (header: string) =>
  header
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const getCell = (row: Record<string, unknown>, ...headers: string[]) => {
  const keys = new Set(headers.map(normalizeHeader));
  const entry = Object.entries(row).find(([key]) =>
    keys.has(normalizeHeader(key)),
  );
  return entry?.[1];
};

const getText = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text || null;
};

const getDateText = (value: unknown): string | null => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (date) {
      const month = String(date.m).padStart(2, "0");
      const day = String(date.d).padStart(2, "0");
      return `${date.y}-${month}-${day}`;
    }
  }
  return getText(value);
};

const getBoolean = (
  value: unknown,
  defaultValue: boolean | null,
): boolean | null => {
  if (value === null || value === undefined || value === "")
    return defaultValue;
  if (typeof value === "boolean") return value;
  if (typeof value === "number" && (value === 1 || value === 0)) {
    return value === 1;
  }
  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(normalized)) return true;
  if (["false", "0", "no", "n"].includes(normalized)) return false;
  throw new Error(`Invalid boolean value: ${String(value)}`);
};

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
      try {
        const binaryStr = event.target?.result;
        const workbook = XLSX.read(binaryStr, {
          type: "binary",
          cellDates: true,
        });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error("The uploaded file has no worksheets.");
        const sheet = workbook.Sheets[sheetName];
        const rawData =
          XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

        const formattedUsers: ParsedUser[] = rawData
          .map((row, index) => {
            const email = getText(getCell(row, "email", "email_address")) ?? "";
            const role = getText(getCell(row, "role")) ?? "priest";
            try {
              return {
                email,
                name: getText(getCell(row, "full_name", "name")) ?? "",
                phone: getText(getCell(row, "phone")),
                active: getBoolean(getCell(row, "active"), true) ?? true,
                role,
                address: getText(getCell(row, "address")),
                notes: getText(getCell(row, "notes")),
                date_of_birth: getDateText(getCell(row, "date_of_birth")),
                photo: getText(getCell(row, "photo")),
                province: getText(getCell(row, "province")),
                diocese: getText(getCell(row, "diocese")),
                visa_number: getText(getCell(row, "visa_number")),
                visa_category: getText(getCell(row, "visa_category")),
                visa_expiry_date: getDateText(getCell(row, "visa_expiry_date")),
                passport_number: getText(getCell(row, "passport_number")),
                car_plate: getText(getCell(row, "car_plate")),
                secondary: getText(getCell(row, "secondary")),
                has_car: getBoolean(getCell(row, "has_car"), null),
              };
            } catch (error) {
              const reason =
                error instanceof Error ? error.message : "Invalid row data.";
              throw new Error(`Row ${index + 2}: ${reason}`);
            }
          })
          .filter((user) => user.email !== "");

        setUsers(formattedUsers);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Could not read the file.";
        alert(`Error: ${message}`);
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleUploadSubmit = async () => {
    if (users.length === 0) return;
    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session)
        throw new Error("Please sign in as an admin and try again.");

      const response = await fetch('/api/bulk-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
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
        Upload a CSV or Excel file with profile columns. The{" "}
        <strong>Email</strong>
        column is required; <strong>Full Name</strong> is optional. Priest
        profiles will be created from the provided fields. The <code>id</code>{" "}
        and
        <code> created_at</code> columns are generated automatically. Users will
        have the default password <code>123123123</code>.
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
            <h2 className="text-lg font-semibold">
              Preview ({users.length} users found)
            </h2>
            <button
              onClick={handleUploadSubmit}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "Creating Users and Profiles..."
                : "Create Users and Profiles"}
            </button>
          </div>

          <div className="max-h-64 overflow-auto border rounded">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "Name",
                    "Email",
                    "Phone",
                    "Address",
                    "Passport Number",
                    "Visa Number",  
                    "Date of Birth",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-2 text-left font-medium text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((u, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2">{u.name || "-"}</td>
                    <td className="px-4 py-2">{u.email}</td>
                    <td className="px-4 py-2">{u.phone || "-"}</td>
                    <td className="px-4 py-2">{u.address || "-"}</td>
                    <td className="px-4 py-2">{u.passport_number || "-"}</td>
                    <td className="px-4 py-2">{u.visa_number || "-"}</td>
                    <td className="px-4 py-2">{u.date_of_birth || "-"}</td>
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
            Successfully created: {report.success.length} users and priest
            profiles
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
