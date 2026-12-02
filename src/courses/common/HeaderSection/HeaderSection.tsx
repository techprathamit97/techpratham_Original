import React, { useState, useEffect } from 'react';
import { ArrowTopRightIcon, ChevronRightIcon } from '@radix-ui/react-icons';
import { CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { categoryPrice } from "@/components/assets/categoryPrice";
import { useForm } from 'react-hook-form';
import { getLeadSource, isGoogleAdsVisitor } from '@/lib/leadSourceDetection';
import PhoneInput from '@/components/common/PhoneInput/PhoneInput';
import { redirectToThankYou, FORM_TYPES } from '@/lib/thankYouRedirect';

import './header.css';

// Custom styles for PhoneInput on the dark (hexagonal) form card.
const phoneInputStyles = `
  .phone-input-header .country-select button {
    background: rgba(255, 255, 255, 0.04) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    color: rgb(229, 231, 235) !important;
  }

  .phone-input-header .country-select button:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }

  .phone-input-header input {
    background: rgba(255, 255, 255, 0.04) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    color: rgb(243, 244, 246) !important;
  }

  .phone-input-header input::placeholder {
    color: rgb(148, 150, 165) !important;
  }

  .phone-input-header input:focus {
    outline: none !important;
    border-color: #ff2e41 !important;
  }

  /* Bright lit gradient border for the enquiry form (matches award card) */
  .enquire-glow-border::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.5px;
    background: linear-gradient(
      135deg,
      rgba(255, 164, 180, 0.95) 0%,
      rgba(255, 46, 65, 0.85) 35%,
      rgba(130, 60, 170, 0.55) 68%,
      rgba(255, 120, 140, 0.9) 100%
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
            mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }
`;

const getPriceByCategory = (category?: string) => {
    if (!category) return null;

    const match = categoryPrice.find(
        (item) =>
            item.Category.toLowerCase() === category.toLowerCase()
    );

    return match?.price ?? null;
};

const formatINR = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);

const HeaderSection = ({ course }: any) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isPhoneValid, setIsPhoneValid] = useState(false);
    const [categorySlug, setCategorySlug] = useState<string>('');
    
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        defaultValues: {
            fullName: '',
            phone: '',
            email: '',
            course: course?.title ? course.title.replace(/<[^>]*>/g, '') : '',
            formType: 'course-header-enquiry',
            consent: true
        }
    });

    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState('');

    // The enquiry form is interactive and not needed for SSR/SEO. Rendering it
    // only after mount makes the server output and first client render match,
    // eliminating the "server HTML contains <input> in <form>" hydration
    // mismatch (also robust against form-injecting browser extensions). A
    // same-size placeholder reserves its space so there is no layout shift.
    const [formReady, setFormReady] = useState(false);
    useEffect(() => setFormReady(true), []);

    // Fetch category slug when component mounts or course changes
    useEffect(() => {
        const fetchCategorySlug = async () => {
            if (!course?.category) return;
            
            try {
                const response = await fetch('/api/category/fetch');
                if (response.ok) {
                    const categories = await response.json();
                    const foundCategory = categories.find((cat: any) => cat.name === course.category);
                    if (foundCategory) {
                        setCategorySlug(foundCategory.slug);
                    } else {
                        // Fallback to converting category name to slug
                        setCategorySlug(course.category.toLowerCase().replace(/\s+/g, '-'));
                    }
                }
            } catch (error) {
                console.error('Error fetching category slug:', error);
                // Fallback to converting category name to slug
                setCategorySlug(course.category.toLowerCase().replace(/\s+/g, '-'));
            }
        };

        fetchCategorySlug();
    }, [course?.category]);

    // Update course field when course prop changes
    useEffect(() => {
        if (course?.title) {
            setValue('course', course.title.replace(/<[^>]*>/g, ''));
        }
    }, [course?.title, setValue]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setValue(name as any, value);
    };

    const onSubmit = async (data: any) => {
        // Prevent submission if phone is invalid
        if (!isPhoneValid) {
            setSubmitError('Please enter a valid phone number');
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError('');

            // Determine source based on URL parameters
            const source = getLeadSource();

            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    phone: phoneNumber, // Use the formatted phone number from PhoneInput
                    source: source,
                }),
            });

            if (response.ok) {
                setSubmitSuccess(true);
                
                // Reset form
                reset();
                setPhoneNumber('');
                setIsPhoneValid(false);
                
                // Redirect to Thank You page with conversion tracking
                setTimeout(() => {
                    redirectToThankYou({
                        formType: FORM_TYPES.COURSE_HEADER_ENQUIRY,
                        course: course?.title?.replace(/<[^>]*>/g, '') || '',
                        source: source,
                        additionalData: {
                            lead_value: 1,
                            form_location: 'course_header',
                            course_category: course?.category || ''
                        }
                    });
                }, 1000);
                
            } else {
                const errorData = await response.json();
                setSubmitError(errorData.message || 'Failed to submit form. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            setSubmitError('Network error. Please check your connection and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const makeSlug = (text: string) => {
        return text.toLowerCase().replace(/\s+/g, "-");
    }

    return (
        <div className='hexHeader flex flex-col items-center justify-center w-full h-auto text-gray-100 relative min-h-[385px] py-3 md:py-6 overflow-hidden'>

            {/* Add custom styles for PhoneInput */}
            <style dangerouslySetInnerHTML={{ __html: phoneInputStyles }} />

            {/* Tiled hexagon (honeycomb) pattern */}
            <div className="hexHeader-hexagons pointer-events-none absolute inset-0 h-full w-full z-0" aria-hidden="true" />

            {/* Red radial glow */}
            <div className="hexHeader-glow pointer-events-none absolute inset-0 h-full w-full z-0" aria-hidden="true" />

            {/* Main Content Wrapper - Shifted to grid-cols-2 on desktop */}
            <div className="relative md:w-10/12 w-11/12 h-auto grid md:grid-cols-[1.7fr_1fr] grid-cols-1 gap-8 items-center z-20">

                {/* Left Side: Course Details */}
                <div className=' h-auto'>
                    <div className='flex flex-row flex-wrap gap-2 items-center justify-start mb-6 md:text-sm text-xs text-[#ff7080]'>
                        <span>Courses</span>
                        <ChevronRightIcon />
                        <Link href={`/courses/domain/${categorySlug}`} className='transition-all duration-300 hover:underline hover:text-[#ff2e41]'>{course.category}</Link>
                        <ChevronRightIcon />
                        <div className='text-gray-300 font-medium' dangerouslySetInnerHTML={{ __html: course.title }} />
                    </div>

                    <span className={`inline-block px-5 py-1.5 rounded-full md:text-base text-sm font-medium bg-[#FF2E41] text-white shadow-[0_0_20px_rgba(255,46,65,0.5)]`}>
                        {course.category}
                    </span>

                    <div className="md:text-4xl text-2xl font-extrabold leading-tight flex-1 pr-2 mt-4 mb-2 text-white">
                        <h1 dangerouslySetInnerHTML={{ __html: course.title }} />
                    </div>
                    <div className="md:text-sm text-sm mb-5 flex-grow flex flex-row gap-2 max-w-[700px] text-gray-300 leading-relaxed">
                        <CircleCheck className='w-6 h-6 mt-[2px] md:flex hidden flex-shrink-0 text-[#FF2E41]' />
                        <div dangerouslySetInnerHTML={{ __html: course.shortDesc }} />
                    </div>

                    <div className='w-full h-auto flex md:flex-row flex-col gap-2 md:items-center items-start justify-between mb-5'>
                        <div className="flex items-center gap-1">
                            <span className="flex flex-row items-center justify-start">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} width="20" height="20" viewBox="0 0 24 24" fill="#fcbc05" className="w-6 h-6">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                    </svg>
                                ))}
                            </span>
                            <span className="text-white font-semibold ml-1">5/5</span>
                            <span className="text-gray-400 font-normal">(4,890 Reviews)</span>
                        </div>
                    </div>

                    <div className="flex px-4 py-3 gap-6 rounded-xl border border-white/10 bg-white/[0.03] max-w-fit mb-6">
                        <div className="flex flex-col gap-1">
                            <p className="md:text-sm xs:text-xs text-gray-400">Level</p>
                            <p className="md:text-sm xs:text-base font-semibold text-white">{course.level}</p>
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="md:text-sm xs:text-xs text-gray-400">Duration</p>
                            <p className="md:text-sm xs:text-base font-semibold text-white">{course.duration}</p>
                        </div>
                    </div>

                    <div className='w-full h-auto flex flex-row flex-wrap gap-3'>
                        <Link href={`/courses/enrollment/${course.link}`} className='w-auto'>
                            <Button variant='manual' className='w-full px-8 shadow-[0_0_20px_rgba(255,46,65,0.45)]'>Enroll Now</Button>
                        </Link>
                    </div>
                </div>

                {/* Right Side: Dark Enquiry Form */}
                <div className="w-full max-w-[340px] justify-self-center md:justify-self-end">
                    {!formReady && (
                        <div className="rounded-2xl w-full min-h-[480px] bg-[#1a1440]/30 backdrop-blur-md" aria-hidden="true" />
                    )}
                    {formReady && (
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="enquire-glow-border relative bg-[#1a1440]/30 backdrop-blur-md rounded-2xl p-6 shadow-[0_0_45px_rgba(255,46,65,0.18)] w-full flex flex-col gap-4 text-gray-100"
                    >
                        <div className="text-center mb-2">
                            <h3 className="text-2xl font-bold tracking-wide text-white">Enquire This Course</h3>
                        </div>

                        {/* Success/Error Messages */}
                        {submitSuccess && (
                            <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2 text-green-300 text-sm text-center">
                                ✅ Form submitted successfully! We'll reach you soon!
                            </div>
                        )}

                        {submitError && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 text-red-300 text-sm text-center">
                                ❌ {submitError}
                            </div>
                        )}

                        {/* Name Field */}
                        <div className="flex flex-col gap-1">
                            <Input
                                {...register('fullName', { required: 'Full name is required' })}
                                type="text"
                                placeholder="Full Name*"
                                disabled={submitting}
                                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-5 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-[#ff2e41] transition-all disabled:opacity-50"
                            />
                            {errors.fullName && (
                                <span className="text-red-400 text-xs">{errors.fullName.message}</span>
                            )}
                        </div>

                        {/* Phone Number Field with Country Code */}
                        <div className="flex flex-col gap-1">
                            <PhoneInput
                                value={phoneNumber}
                                onChange={(phone) => {
                                    setPhoneNumber(phone);
                                    setValue('phone', phone);
                                }}
                                onValidationChange={setIsPhoneValid}
                                placeholder="Contact Number*"
                                required
                                size="md"
                                className="phone-input-header"
                            />
                        </div>

                        {/* Email ID Field */}
                        <div className="flex flex-col gap-1">
                            <Input 
                                {...register('email', { 
                                    required: 'Email is required',
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: 'Invalid email address'
                                    }
                                })}
                                type="email"
                                placeholder="Email ID*"
                                disabled={submitting}
                                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-5 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-[#ff2e41] transition-all disabled:opacity-50"
                            />
                            {errors.email && (
                                <span className="text-red-400 text-xs">{errors.email.message}</span>
                            )}
                        </div>

                        {/* Course Autofill Field */}
                        <div className="flex flex-col gap-1">
                            <Input
                                {...register('course')}
                                type="text"
                                disabled
                                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-5 text-sm text-gray-300 cursor-not-allowed font-medium"
                            />
                        </div>

                        {/* Submit Button */}
                        <Button 
                            type="submit" 
                            variant="manual" 
                            disabled={submitting || !isPhoneValid}
                            className="w-full mt-2 py-5 font-semibold shadow-[0_0_25px_rgba(255,46,65,0.55)] transform active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? 'Submitting...' : 'Submit Request'}
                        </Button>
                        
                       
                    </form>
                    )}
                </div>

            </div>
        </div>
    );
};

export default HeaderSection;