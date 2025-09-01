import React from "react";

const SpeakerCard = ({ image, name, date, time, location }) => {
    return (
        <div className="max-w-sm w-full bg-white rounded-xl shadow-lg overflow-hidden transform transition duration-300 hover:scale-105">
            {/* Image */}
            <img
                src={image}
                alt={name}
                className="w-full h-48 object-cover"
            />

            {/* Details */}
            <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-800">{name}</h2>

                <div className="mt-2 text-sm text-gray-600 space-y-1">
                    <p><span className="font-medium">Date:</span> {date}</p>
                    <p><span className="font-medium">Time:</span> {time}</p>
                    <p><span className="font-medium">Location:</span> {location}</p>
                </div>
            </div>
        </div>
    );
};

export default SpeakerCard;
