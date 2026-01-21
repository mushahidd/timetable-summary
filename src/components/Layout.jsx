import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Calendar, Calculator } from 'lucide-react';

const Layout = ({ children }) => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
                                <BookOpen className="h-6 w-6" />
                                <span>UniTools</span>
                            </Link>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                to="/timetable"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/timetable')
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>Timetable</span>
                                </div>
                            </Link>
                            <Link
                                to="/gpa"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/gpa')
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Calculator className="h-4 w-4" />
                                    <span>GPA Calc</span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;
