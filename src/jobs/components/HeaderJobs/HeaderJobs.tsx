import React from 'react';

import './header.css';

const HeaderJobs = () => {
    return (
        <div className='hexHeader flex flex-col items-center justify-center w-full h-auto text-gray-100 relative min-h-[320px] md:min-h-[385px] py-10 md:py-16 overflow-hidden'>

            {/* Tiled hexagon (honeycomb) pattern */}
            <div className="hexHeader-hexagons pointer-events-none absolute inset-0 h-full w-full z-0" aria-hidden="true" />

            {/* Red radial glow */}
            <div className="hexHeader-glow pointer-events-none absolute inset-0 h-full w-full z-0" aria-hidden="true" />

            {/* Centered title */}
            <h1 className='relative z-20 md:text-6xl text-3xl font-semibold text-white text-center'>Job Openings</h1>
        </div>
    )
}

export default HeaderJobs
