"use client";

import React, { useEffect, useState } from 'react';
import { ArrowTopRightIcon } from '@radix-ui/react-icons';
import Link from 'next/link';
import Image from 'next/image';

// Google Form applicants are sent to when they click a hiring post.
const APPLY_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeHYS_l6MXeEFUemTmchIm49LBHetX3sVunysl6SXq777UjIg/viewform";

/* ================= TYPES ================= */
interface EventItem {
    _id: string;
    type: "video" | "placement" | "hiring";
    videoUrl?: string;
    image?: string;
    createdAt?: string;
    updatedAt?: string;
}

/* ================= HELPERS ================= */
// Check if image was uploaded or updated within last 5 days
const isNewImage = (createdAt?: string, updatedAt?: string) => {
    if (!createdAt && !updatedAt) return false;

    const today = new Date();

    if (createdAt) {
        const uploadDate = new Date(createdAt);
        const diffDays = Math.ceil(Math.abs(today.getTime() - uploadDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 5) return true;
    }

    if (updatedAt) {
        const updateDate = new Date(updatedAt);
        const diffDays = Math.ceil(Math.abs(today.getTime() - updateDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 5) return true;
    }

    return false;
};

const JobsSection = () => {
    const [hirings, setHirings] = useState<string[]>([]);
    const [hiringDates, setHiringDates] = useState<{ createdAt: string; updatedAt: string }[]>([]);
    const [loading, setLoading] = useState(false);

    /* ================= FETCH HIRING IMAGES ================= */
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetch("/api/event", {
                    cache: "no-store",
                    next: { revalidate: 0 }
                });

                if (!res.ok) throw new Error('Failed to fetch events');

                const data: EventItem[] = await res.json();

                const hiringItems: string[] = [];
                const hiringDateItems: { createdAt: string; updatedAt: string }[] = [];

                data.forEach((item) => {
                    if (item.type === "hiring" && item.image) {
                        hiringItems.push(item.image);
                        hiringDateItems.push({
                            createdAt: item.createdAt || '',
                            updatedAt: item.updatedAt || ''
                        });
                    }
                });

                setHirings(hiringItems);
                setHiringDates(hiringDateItems);
            } catch (error) {
                console.error('Error fetching events:', error);
                setHirings([]);
                setHiringDates([]);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    return (
        <div className='w-full h-auto flex flex-col items-center justify-center bg-white'>
            <div className='md:w-10/12 w-11/12 h-auto flex flex-col items-center justify-center py-16 gap-10'>

                {/* ================= JOIN OUR TEAM CARD ================= */}
                <div
                    className='p-[3px] shadow flex items-center justify-center w-full h-full bg-gradient-to-tl'
                    style={{
                        backgroundImage: 'linear-gradient(to top left, #ff0000, #ff9900, #33cc33, #3399ff, #9900cc, #ff3399)'
                    }}
                >
                    <div className='w-full h-auto bg-[#eee] p-6 flex md:flex-row flex-col md:gap-0 gap-8 items-start justify-between'>
                        <div className='flex flex-col gap-3'>
                            <div className='md:text-3xl text-xl font-bold'>Join Our Team</div>
                            <div className='mb-6 md:w-10/12 w-full'>
                                We're looking for passionate individuals to join our growing team.
                                If you're interested in exciting opportunities and want to be part of
                                our innovative company culture, we'd love to hear from you.
                            </div>
                            <div className='flex md:flex-row flex-col gap-2 items-start justify-start md:w-auto w-full'>
                                <div className='p-2 rounded text-sm font-normal bg-white flex flex-row gap-2 items-center justify-center transition-all duration-300 hover:text-white hover:bg-black cursor-pointer'>
                                    <Image src='/support/work-from-home.png' alt='' width={40} height={40} />
                                    <span>Remote/Hybrid</span>
                                </div>
                                <div className='p-2 rounded text-sm font-normal bg-white flex flex-row gap-2 items-center justify-center transition-all duration-300 hover:text-white hover:bg-black cursor-pointer'>
                                    <Image src='/support/working-time.png' alt='' width={40} height={40} />
                                    <span>Full Time</span>
                                </div>
                            </div>
                        </div>
                        <div className='md:w-2/12 w-full flex justify-end'>
                            <Link
                                href="https://docs.google.com/forms/d/e/1FAIpQLSeHYS_l6MXeEFUemTmchIm49LBHetX3sVunysl6SXq777UjIg/viewform"
                                target="_blank"
                                rel="noopener noreferrer"
                                className='flex flex-row gap-1 items-center justify-center font-semibold cursor-pointer'
                            >
                                <span className='hover:underline'>Apply Now</span>
                                <ArrowTopRightIcon className='w-5 h-5' />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ================= LATEST HIRING GRID ================= */}
                <div className='w-full h-auto flex flex-col items-center justify-center gap-6'>
                    <div className='flex items-center justify-center gap-2'>
                        <h2 className='md:text-3xl text-xl font-bold text-center'>Latest Hiring</h2>
                        <Image
                            src="/home/hero/logo/new_red.gif"
                            alt="NEW"
                            width={40}
                            height={20}
                            className="w-10 h-5 object-contain"
                            unoptimized
                        />
                    </div>

                    {loading && (
                        <div className='w-full flex items-center justify-center py-10'>
                            <div className='text-gray-400 text-sm'>Loading...</div>
                        </div>
                    )}

                    {!loading && hirings.length === 0 && (
                        <div className='w-full flex items-center justify-center py-10'>
                            <div className='text-gray-400 text-sm'>No hiring posts.</div>
                        </div>
                    )}

                    {!loading && hirings.length > 0 && (
                        <div className='w-full max-w-6xl grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-2'>
                            {hirings.map((img, index) => (
                                <Link
                                    key={`hiring-${index}`}
                                    href={APPLY_FORM_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className='relative w-full rounded-xl overflow-hidden shadow-md border border-gray-100 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-[#f7f7f7]'
                                >
                                    {isNewImage(hiringDates[index]?.createdAt, hiringDates[index]?.updatedAt) && (
                                        <div className='absolute top-2 right-2 z-10'>
                                            <Image
                                                src="/home/hero/logo/new_red.gif"
                                                alt="NEW"
                                                width={40}
                                                height={20}
                                                className="w-9 h-5 bg-white object-contain rounded"
                                                unoptimized
                                            />
                                        </div>
                                    )}
                                    <Image
                                        src={img}
                                        alt={`Hiring ${index + 1}`}
                                        width={200}
                                        height={400}
                                        sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 280px"
                                        className='w-full h-auto object-contain'
                                    />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default JobsSection
