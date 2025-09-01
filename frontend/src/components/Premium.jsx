import React from 'react';
import premium from '../assets/premium.jpg';

const PremiumFeatures = () => (
    <section className="bg-yellow-50 rounded-lg p-10 max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-10">
        <div className="md:w-1/2 space-y-6">
            <h2 className="text-3xl font-extrabold text-gray-900">
                Get more with Smart Summarizer Premium
            </h2>
            <ul className="space-y-4 text-gray-700 text-lg">
                <li className="flex items-start gap-3">
                    <span className="text-green-600 mt-1">✔️</span>
                    <p>Access advanced AI summarization for longer and complex videos.</p>
                </li>
                <li className="flex items-start gap-3">
                    <span className="text-green-600 mt-1">✔️</span>
                    <p>Export summaries in multiple formats including PDF and TXT.</p>
                </li>
                <li className="flex items-start gap-3">
                    <span className="text-green-600 mt-1">✔️</span>
                    <p>Save, organize, and share your summaries securely across devices.</p>
                </li>
            </ul>
            <button className="mt-6 bg-yellow-400 hover:bg-yellow-500 font-bold text-black px-6 py-3 rounded-md shadow-md transition">
                Get Premium
            </button>
        </div>

        <div className="md:w-1/2 relative">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
                <h3 className="text-xl font-bold mb-4">Concise Video Summaries</h3>
                <p className="mb-4 text-sm text-gray-600">
                    Smart Summarizer extracts only key points from lengthy video speeches, saving hours of watching.
                </p>
                <img
                    src={premium}
                    alt="Summary Example"
                    className="rounded-md w-full shadow"
                />
            </div>
        </div>
    </section>
);

export default PremiumFeatures;

