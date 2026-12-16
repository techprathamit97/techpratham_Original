import React from 'react';
import Image from 'next/image';

const HeaderJobs = () => {
    return (
        <div className='w-full h-auto flex items-center justify-center relative'>
            <Image src='/training/header.jpg' alt='TechPratham job openings and careers' width={1920} height={1080} className='w-full md:h-96 h-56 object-cover' />
            <h1 className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 md:text-6xl text-2xl font-semibold text-white text-center'>Job Openings</h1>
        </div>
    )
}

export default HeaderJobs