import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Search, FileSpreadsheet, AlertCircle, Filter } from 'lucide-react';

const Timetable = () => {
    const [file, setFile] = useState(null);
    const [headers, setHeaders] = useState([]);
    const [parsedData, setParsedData] = useState([]); // Data with parsed metadata
    const [filterOptions, setFilterOptions] = useState({
        semesters: [],
        sections: [],
        shifts: []
    });
    const [filters, setFilters] = useState({
        semester: '',
        section: '',
        shift: ''
    });
    const [filteredData, setFilteredData] = useState([]);
    const [searched, setSearched] = useState(false);

    // Helper to parse the batch string, e.g., "BSCS-I-A (M)" or "BSCS-V-C (E)"
    const parseBatch = (batchStr) => {
        if (!batchStr || typeof batchStr !== 'string') return null;

        // Normalize string: trim and remove multiple spaces
        const cleanStr = batchStr.trim();

        // Regex to match flexible formats:
        // Supports: BSCS-I-A (M), BSCS - V - C (E), BSCS-5-A(Morning)
        // Group 1: Dept (alphanumeric)
        // Group 2: Semester (alphanumeric, Roman or Arabic)
        // Group 3: Section (alphanumeric)
        // Group 4: Shift Code (Letter M/E or word)
        const regex = /^([A-Za-z0-9]+)\s*-\s*([A-Za-z0-9]+)\s*-\s*([A-Za-z0-9]+)(?:\s*\(?([A-Za-z]+)\)?)?$/i;
        const match = cleanStr.match(regex);

        if (match) {
            const rawShift = match[4] ? match[4].toUpperCase() : '';
            let shift = rawShift;

            // Normalize shift
            if (rawShift.startsWith('M')) shift = 'Morning';
            else if (rawShift.startsWith('E')) shift = 'Evening';
            else if (rawShift === '') shift = 'Unknown';

            return {
                dept: match[1].toUpperCase(),
                semester: match[2].toUpperCase(),
                section: match[3].toUpperCase(),
                shift: shift
            };
        }
        return null;
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setFile(file);
        setSearched(false);
        setFilteredData([]);

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const jsonData = XLSX.utils.sheet_to_json(ws, { header: 1 });

            if (jsonData.length > 0) {
                // Smarter header detection: look for row with "Day", "Time", "Course", "Batch" etc.
                // We'll scan the first 10 rows to find a likely header row
                let headerIndex = -1;
                for (let i = 0; i < Math.min(10, jsonData.length); i++) {
                    const row = jsonData[i];
                    if (row && row.some(cell => typeof cell === 'string' &&
                        (cell.toLowerCase().includes('batch') || cell.toLowerCase().includes('day') || cell.toLowerCase().includes('time'))
                    )) {
                        headerIndex = i;
                        break;
                    }
                }

                // Fallback to 0 if not found
                if (headerIndex === -1) headerIndex = 0;

                const headersRaw = jsonData[headerIndex] || [];
                setHeaders(headersRaw);

                // Find index of the 'Batches' column
                // logic: search for "batch" OR "class" OR assume first column if it looks like a batch pattern
                let batchColIndex = headersRaw.findIndex(h =>
                    h && typeof h === 'string' && (h.toLowerCase().includes('batch') || h.toLowerCase().includes('class'))
                );

                const dataRows = jsonData.slice(headerIndex + 1);

                // If column not found by name, try to sniff distinct values in first few columns
                if (batchColIndex === -1 && dataRows.length > 0) {
                    // check col 0
                    const col0Val = dataRows[0][0];
                    if (parseBatch(col0Val)) {
                        batchColIndex = 0;
                    }
                }

                // Process rows to extract metadata
                const processed = dataRows.map(row => {
                    const batchVal = batchColIndex !== -1 ? row[batchColIndex] : row[0];
                    const meta = parseBatch(batchVal);
                    // Keep the row if it's valid data. 
                    // Even if parsing failed, we might want to keep it? 
                    // For now, if parsing fails, we can't filter it effectively by dropdowns, but we keep it for "All" view?
                    // Let's only keep rows where we successfully parsed metadata to avoid junk.
                    return {
                        rowOriginal: row,
                        meta: meta
                    };
                }).filter(item => item.rowOriginal && item.rowOriginal.length > 0 && item.meta);

                setParsedData(processed);

                // Extract unique options for filters
                // Sort semesters numerically if possible, else alphabetically
                const sortSemesters = (a, b) => {
                    const romanMap = { 'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7, 'VIII': 8 };
                    const valA = romanMap[a] || parseInt(a) || a;
                    const valB = romanMap[b] || parseInt(b) || b;
                    if (typeof valA === 'number' && typeof valB === 'number') return valA - valB;
                    return String(valA).localeCompare(String(valB));
                };

                const sems = [...new Set(processed.map(p => p.meta.semester).filter(Boolean))].sort(sortSemesters);
                const secs = [...new Set(processed.map(p => p.meta.section).filter(Boolean))].sort();
                const shifts = [...new Set(processed.map(p => p.meta.shift).filter(Boolean))].sort();

                setFilterOptions({
                    semesters: sems,
                    sections: secs,
                    shifts: shifts
                });
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleSearch = () => {
        if (!parsedData.length) return;

        const { semester, section, shift } = filters;

        // If no filters selected, show all (or maybe show nothing? typically show all if clicked, or enforce at least one?)
        // Let's show all matching the criteria provided.

        const results = parsedData.filter(item => {
            const m = item.meta;
            const matchSem = semester ? m.semester === semester : true;
            const matchSec = section ? m.section === section : true;
            const matchShift = shift ? m.shift === shift : true;

            return matchSem && matchSec && matchShift;
        });

        setFilteredData(results);
        setSearched(true);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                    Timetable Extractor
                </h1>
                <p className="text-gray-600 mt-3 text-lg">
                    Upload your semester schedule and filter by your section.
                </p>
            </div>

            {/* Upload Section */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 transition-all hover:shadow-2xl">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-10 bg-gray-50 hover:bg-gray-100 transition-colors group">
                    <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                        <FileSpreadsheet className="h-10 w-10 text-indigo-500" />
                    </div>
                    <p className="text-gray-700 font-medium mb-2 text-lg">
                        {file ? file.name : "Drop your Excel file here"}
                    </p>
                    <p className="text-gray-500 text-sm mb-6">Supports .xlsx and .xls formats</p>
                    <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                    />
                    <label
                        htmlFor="file-upload"
                        className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:opacity-90 cursor-pointer font-bold shadow-lg transition-all active:scale-95"
                    >
                        {file ? "Change File" : "Browse Files"}
                    </label>
                </div>
            </div>

            {/* Filter Section */}
            {parsedData.length > 0 && (
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 animate-fade-in-up">
                    <div className="flex items-center gap-2 mb-6 text-gray-800">
                        <Filter className="h-5 w-5" />
                        <h2 className="text-xl font-bold">Filter Options</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Semester Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Semester</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                                value={filters.semester}
                                onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                            >
                                <option value="">All Semesters</option>
                                {filterOptions.semesters.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        {/* Section Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Section</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                                value={filters.section}
                                onChange={(e) => setFilters({ ...filters, section: e.target.value })}
                            >
                                <option value="">All Sections</option>
                                {filterOptions.sections.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        {/* Shift Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Morning / Evening</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                                value={filters.shift}
                                onChange={(e) => setFilters({ ...filters, shift: e.target.value })}
                            >
                                <option value="">All Shifts</option>
                                {filterOptions.shifts.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={handleSearch}
                        className="w-full mt-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 font-bold text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-98"
                    >
                        <Search className="h-5 w-5" />
                        Search Timetable
                    </button>
                </div>
            )}

            {/* Results Section */}
            {searched && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Search Results
                            <span className="ml-3 text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{filteredData.length} entries found</span>
                        </h2>
                    </div>

                    {filteredData.length > 0 ? (
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {headers.map((header, idx) => (
                                                <th key={idx} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                    {header || `Column ${idx + 1}`}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredData.map((item, rowIdx) => (
                                            <tr key={rowIdx} className="hover:bg-indigo-50/50 transition-colors">
                                                {headers.map((_, colIdx) => (
                                                    <td key={colIdx} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {item.rowOriginal[colIdx] || '-'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white border-l-4 border-yellow-400 rounded-r-xl p-8 shadow-sm flex items-start gap-4">
                            <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
                                <AlertCircle className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">No classes found</h3>
                                <p className="text-gray-600 mt-1">
                                    We couldn't find any classes matching your selected filters. Try adjusting the semester, section, or shift.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Timetable;

