import React from 'react';
import ansh from '../assets/ansh.png';
import vedika from '../assets/vedika.png';
import loheyta from '../assets/loheyta.png';

const developers = [
    {
        name: "Ansh Shah",
        profession: "Full Stack Developer",
        photo: ansh, // Place passport photo in public/images/
    },
    {
        name: "Loheyta Dhanure",
        profession: "Frontend Engineer",
        photo: loheyta,
    },
    {
        name: "Vedika Bopche",
        profession: "Backend Specialist",
        photo: vedika,
    },
];

const AboutUs = () => (
    <div className="max-w-4xl mx-auto mt-10 py-5 px-4">
        <h3 className="text-xl font-semibold mb-6 text-center">Meet the Developers</h3>
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
            {developers.map((dev) => (
                <div
                    key={dev.name}
                    className="bg-white rounded-lg shadow-md  p-6 flex flex-col items-center w-full sm:w-72"
                >
                    <img
                        className="w-24 h-24 rounded-full mb-4 object-cover border-4 border-indigo-200"
                        src={dev.photo}
                        alt={dev.name}
                    />
                    <h4 className="font-bold text-lg mb-1">{dev.name}</h4>
                    <span className="text-gray-600">{dev.profession}</span>
                </div>
            ))}
        </div>
    </div>
);

// const AboutUs = () => (
//     <div className="bg-white rounded-lg p-6 shadow-md max-w-xl mx-auto mt-8">
//         <h2 className="text-2xl font-semibold mb-4">Who We Are</h2>
//         <p className="mb-2">
//             We are a team of <span className="font-semibold">three passionate developers</span> dedicated to harnessing technology to make information more accessible and actionable.
//         </p>
//         <p className="mb-2">
//             <span className="font-bold">SMART SUMMARIZER</span> is our solution for anyone seeking clarity from hours of video or long speeches. Our platform effortlessly collects video recordings and speeches from influential speakers, condensing them into <span className="font-semibold">clear, concise PDF summaries</span>.
//         </p>
//         <p className="mb-2">
//             By extracting key takeaways and presenting only the most essential information, we help users save time and focus on what matters most. With Smart Summarizer, complex talks become simple summaries that are quick to read and easy to share.
//         </p>
//         <p className="mt-4 text-sm italic">Built with care by [Your Names Here]</p>
//     </div>
// );

export default AboutUs;

