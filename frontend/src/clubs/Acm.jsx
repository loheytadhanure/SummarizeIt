import React from "react";
import SpeakerCard from "../components/SpeakerCard";
import speaker_1_acm from "../assets/speaker_1_acm.jpg";

const EventsPage = () => {
    return (
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <SpeakerCard
                image={speaker_1_acm}
                name="Dr. John Doe"
                date="12th Sept 2025"
                time="10:00 AM - 11:30 AM"
                location="Auditorium Hall A"
            />

            <SpeakerCard
                image={sampleImage}
                name="Ms. Jane Smith"
                date="13th Sept 2025"
                time="2:00 PM - 3:30 PM"
                location="Conference Room 2"
            />
        </div>
    );
};

export default EventsPage;
