import React, { useState } from "react";
import logo from "../assets/logo.png";
import dropdownIcon from "../assets/dropdown_icon.png";
import { Link, NavLink } from "react-router-dom";

const Navbar = () => {
    const [open, setOpen] = useState(false);

    return (
        <div className="w-full bg-slate-200 shadow">
            <div className="w-full flex items-center justify-between py-4 px-6 font-medium">
                {/* Left Section (Logo + Dropdown) */}
                <div className="flex items-center gap-6">
                    {/* Logo */}
                    <Link to="/" className="flex items-center">
                        <img src={logo} alt="LOGO" className="h-12 w-auto object-contain" />
                    </Link>

                    {/* Dropdown: Clubs */}
                    <div className="relative group">
                        <span className="cursor-pointer hover:text-purple-600 flex items-center gap-1">
                            COLLEGE CLUBS
                            <span className="text-xs">▼</span>
                        </span>
                        <div className="absolute left-0 mt-2 hidden group-hover:block bg-white shadow-lg rounded-md p-4 w-48">
                            <ul className="space-y-2">
                                <li>
                                    <Link to="/acm" className="hover:text-purple-600">
                                        ACM
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/music" className="hover:text-purple-600">
                                        Ted X
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        IEEE
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        Pictoreal
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        MUN
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        Robotics
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        EDC
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        PASC
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/clubs/sports" className="hover:text-purple-600">
                                        NSS
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Dropdown: Departments */}
                    <div className="relative group">
                        <span className="cursor-pointer hover:text-purple-600 flex items-center gap-1">
                            DEPARTMENTS
                            <span className="text-xs">▼</span>
                        </span>
                        <div className="absolute left-0 mt-2 hidden group-hover:block bg-white shadow-lg rounded-md p-4 w-48">
                            <ul className="space-y-2">
                                <li>
                                    <Link to="/departments/cse" className="hover:text-purple-600">
                                        CE
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/departments/it" className="hover:text-purple-600">
                                        IT
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/departments/entc"
                                        className="hover:text-purple-600"
                                    >
                                        ENTC
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/departments/entc"
                                        className="hover:text-purple-600"
                                    >
                                        ECE
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/departments/entc"
                                        className="hover:text-purple-600"
                                    >
                                        AIDS
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                    {/* Dropdown Most-Visited */}
                    <div className="relative group">
                        <span className="cursor-pointer hover:text-purple-600 flex items-center gap-1">
                            MOST VISITED
                            <span className="text-xs">▼</span>
                        </span>
                        <div className="absolute left-0 mt-2 hidden group-hover:block bg-white shadow-lg rounded-md p-4 w-48">
                            <ul className="space-y-2">
                                <li>
                                    <Link to='/famous/fam1'
                                        className="hover:text-purple-600">
                                        Famous 1
                                    </Link>
                                </li>
                                <li>
                                    <Link to='/famous/fam2'
                                        className="hover:text-purple-600">
                                        Famous 2
                                    </Link>
                                </li>
                                <li>
                                    <Link to='/famous/fam2'
                                        className="hover:text-purple-600">
                                        Famous 3
                                    </Link>
                                </li>
                                <li>
                                    <Link to='/famous/fam4'
                                        className="hover:text-purple-600">
                                        Famous 4
                                    </Link>
                                </li>
                            </ul>
                        </div>

                    </div>
                </div>


                {/* Right Section (Login / Signup) */}
                <ul className="flex items-center gap-6">
                    <li>
                        <NavLink
                            to="/login"
                            className="flex flex-col items-center gap-1 hover:text-purple-500"
                        >
                            <p>LOGIN</p>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/signup" className="flex flex-col items-center gap-1">
                            <p className="px-4 py-2 border-2 bg-purple-600 rounded-md text-white hover:bg-purple-800 transition-colors duration-200">
                                SIGN UP
                            </p>
                        </NavLink>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Navbar;

// import React, { useContext, useState } from "react";
// import logo from "../assets/logo.png";
// import { Link, NavLink } from "react-router-dom";

// const Navbar = () => {
//     const [open, setOpen] = useState(false);

//     return (
//         <div className="w-full bg-slate-200">
//             <div className="w-full flex items-center justify-between py-4 px-6 font-medium">
//                 <Link to="/" className="flex items-center">
//                     <img src={logo} alt="LOGO" className="h-12 w-auto object-contain" />
//                 </Link>

//                 <ul className="flex items-center gap-6">
//                     <li>
//                         <NavLink
//                             to="/login"
//                             className="flex flex-col items-center gap-1 hover:text-purple-500"
//                         >
//                             <p>LOGIN</p>
//                         </NavLink>
//                     </li>
//                     <li>
//                         <NavLink to="/signup" className="flex flex-col items-center gap-1">
//                             <p className="px-4 py-2 border-2 bg-purple-600 rounded-md text-white hover:bg-purple-800 transition-colors duration-200">
//                                 SIGN UP
//                             </p>
//                         </NavLink>
//                     </li>
//                 </ul>
//             </div>
//         </div>
//     );
// };

// export default Navbar;
