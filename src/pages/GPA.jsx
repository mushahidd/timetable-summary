import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, RefreshCw } from 'lucide-react';

const GRADE_POINTS = {
    'A': 4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B': 3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C': 2.0,
    'C-': 1.7,
    'D+': 1.3,
    'D': 1.0,
    'F': 0.0
};

const GPA = () => {
    const [subjects, setSubjects] = useState([
        { id: 1, name: '', credits: 3, grade: 'A' }
    ]);
    const [gpa, setGpa] = useState(0);
    const [showCgpa, setShowCgpa] = useState(false);
    const [previousCgpa, setPreviousCgpa] = useState('');
    const [previousCredits, setPreviousCredits] = useState('');
    const [finalCgpa, setFinalCgpa] = useState(0);

    const addSubject = () => {
        setSubjects([
            ...subjects,
            { id: Date.now(), name: '', credits: 3, grade: 'A' }
        ]);
    };

    const removeSubject = (id) => {
        if (subjects.length > 1) {
            setSubjects(subjects.filter(s => s.id !== id));
        }
    };

    const updateSubject = (id, field, value) => {
        setSubjects(subjects.map(s =>
            s.id === id ? { ...s, [field]: value } : s
        ));
    };

    const calculateGPA = () => {
        let totalPoints = 0;
        let totalCredits = 0;

        subjects.forEach(subject => {
            const points = GRADE_POINTS[subject.grade];
            const credits = parseFloat(subject.credits);
            if (!isNaN(points) && !isNaN(credits)) {
                totalPoints += points * credits;
                totalCredits += credits;
            }
        });

        const currentGpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
        setGpa(currentGpa);

        if (showCgpa && previousCgpa && previousCredits) {
            const prevCgpaVal = parseFloat(previousCgpa);
            const prevCreditsVal = parseFloat(previousCredits);

            if (!isNaN(prevCgpaVal) && !isNaN(prevCreditsVal)) {
                const totalCgpaPoints = (prevCgpaVal * prevCreditsVal) + totalPoints;
                const totalCgpaCredits = prevCreditsVal + totalCredits;
                setFinalCgpa(totalCgpaCredits > 0 ? totalCgpaPoints / totalCgpaCredits : 0);
            }
        }
    };

    useEffect(() => {
        calculateGPA();
    }, [subjects, showCgpa, previousCgpa, previousCredits]);

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900">GPA Calculator</h1>
                <p className="text-gray-600 mt-2">Calculate your Semester GPA and CGPA instantly.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                {/* CGPA Toggle */}
                <div className="flex justify-end mb-6">
                    <label className="flex items-center cursor-pointer gap-3">
                        <span className="text-sm font-medium text-gray-700">Calculate CGPA?</span>
                        <div className="relative">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={showCgpa}
                                onChange={() => setShowCgpa(!showCgpa)}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </div>
                    </label>
                </div>

                {/* Previous CGPA Inputs */}
                {showCgpa && (
                    <div className="grid md:grid-cols-2 gap-6 mb-8 p-6 bg-indigo-50 rounded-xl border border-indigo-100">
                        <div>
                            <label className="block text-sm font-medium text-indigo-900 mb-1">Current CGPA</label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="e.g. 3.5"
                                className="w-full px-4 py-2 rounded-lg border border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                value={previousCgpa}
                                onChange={(e) => setPreviousCgpa(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-indigo-900 mb-1">Completed Credit Hours</label>
                            <input
                                type="number"
                                placeholder="e.g. 60"
                                className="w-full px-4 py-2 rounded-lg border border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                value={previousCredits}
                                onChange={(e) => setPreviousCredits(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Subject List */}
                <div className="space-y-4 mb-8">
                    <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-500 uppercase tracking-wider mb-2 px-2">
                        <div className="col-span-6 md:col-span-5">Subject (Optional)</div>
                        <div className="col-span-3 md:col-span-3">Credits</div>
                        <div className="col-span-3 md:col-span-3">Grade</div>
                        <div className="col-span-1"></div>
                    </div>

                    {subjects.map((subject) => (
                        <div key={subject.id} className="grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-6 md:col-span-5">
                                <input
                                    type="text"
                                    placeholder="Course Name"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={subject.name}
                                    onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                                />
                            </div>
                            <div className="col-span-3 md:col-span-3">
                                <input
                                    type="number"
                                    min="1"
                                    max="6"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={subject.credits}
                                    onChange={(e) => updateSubject(subject.id, 'credits', e.target.value)}
                                />
                            </div>
                            <div className="col-span-3 md:col-span-3">
                                <select
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                                    value={subject.grade}
                                    onChange={(e) => updateSubject(subject.id, 'grade', e.target.value)}
                                >
                                    {Object.keys(GRADE_POINTS).map(grade => (
                                        <option key={grade} value={grade}>{grade}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-span-1 flex justify-center">
                                <button
                                    onClick={() => removeSubject(subject.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                    disabled={subjects.length === 1}
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={addSubject}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 font-medium hover:border-indigo-500 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    Add Subject
                </button>
            </div>

            {/* Results */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Semester GPA</p>
                        <p className="text-4xl font-bold text-indigo-600 mt-1">{gpa.toFixed(2)}</p>
                    </div>
                    <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                        <Calculator className="h-6 w-6" />
                    </div>
                </div>

                {showCgpa && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total CGPA</p>
                            <p className="text-4xl font-bold text-emerald-600 mt-1">{finalCgpa.toFixed(2)}</p>
                        </div>
                        <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                            <RefreshCw className="h-6 w-6" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GPA;
