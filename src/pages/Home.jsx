import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Calculator, ArrowRight } from 'lucide-react';

const Home = () => {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl mb-6">
                Student Utility <span className="text-indigo-600">Hub</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mb-12">
                Everything you need to manage your academic life. Extract your timetable instantly and calculate your GPA with ease.
            </p>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
                <Link to="/timetable" className="group relative bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-indigo-100">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight className="text-indigo-600" />
                    </div>
                    <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-6 text-indigo-600">
                        <Calendar className="h-6 w-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Timetable Extractor</h2>
                    <p className="text-gray-600">Upload your department's Excel sheet and instantly find your class schedule.</p>
                </Link>

                <Link to="/gpa" className="group relative bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-indigo-100">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight className="text-indigo-600" />
                    </div>
                    <div className="h-12 w-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6 text-emerald-600">
                        <Calculator className="h-6 w-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">GPA Calculator</h2>
                    <p className="text-gray-600">Calculate your Semester GPA and CGPA with our easy-to-use tool.</p>
                </Link>
            </div>
        </div>
    );
};

export default Home;
